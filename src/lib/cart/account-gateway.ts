import "server-only";

import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

import type {
  NextRequest,
} from "next/server";

import { z } from "zod";

import { AuthError } from "@/lib/auth/errors";

import {
  getWordPressAccountCart,
  saveWordPressAccountCart,
  getWordPressCartMigrationIdentity,
  getWordPressCartMigrationStatus,
  commitWordPressCartMigration,
} from "@/lib/auth/wordpress";

import {
  getWooCommerceCart,
  addWooCommerceCartItem,
  updateWooCommerceCartItem,
  removeWooCommerceCartItem,
} from "@/lib/woocommerce/cart";

import {
  requireCustomerCartOwner,
} from "./account-owner";

import {
  getCartToken,
} from "./session";

import {
  addCartItemSchema,
  updateCartItemSchema,
  removeCartItemSchema,
} from "./mutation-schemas";

import {
  type AccountCartResponse,
  type AccountCartSnapshot,
} from "./account-schemas";

import {
  createAccountCartSnapshot,
  buildAccountCartMergePlan,
  requireValidMergePlan,
} from "./account-reconciliation";

import {
  buildMigrationCandidate,
  verifyCandidateSession,
  snapshotFingerprint,

  type CandidateIdentityVerifier,
} from "./migration-candidate";

import type {
  Cart,
} from "./schemas";

// ==========================================
// Account Gateway Request Schemas
// ==========================================

const scopeSchema = z
  .string()
  .regex(/^[a-f0-9]{64}$/);

export const accountCartActionSchema =
  z.discriminatedUnion("action", [
    z.object({
      action: z.literal("add"),

      scope: scopeSchema,

      input: addCartItemSchema,
    }).strict(),

    z.object({
      action: z.literal("update"),

      scope: scopeSchema,

      input: updateCartItemSchema,
    }).strict(),

    z.object({
      action: z.literal("remove"),

      scope: scopeSchema,

      input: removeCartItemSchema,
    }).strict(),

    z.object({
      action: z.literal("migrate"),

      scope: scopeSchema,
    }).strict(),
  ]);

export type AccountCartAction =
  z.infer<typeof accountCartActionSchema>;

export interface AccountGatewayResponse {
  cart: Cart;

  revision: number;

  scope: string;

  migration?: {
    committed: true;

    replayed: boolean;
  };
}

// ==========================================
// Feature Gate
// ==========================================

function assertGatewayEnabled(): void {
  if (
    process.env
      .TECHBAZAR_CART_MIGRATION_ENABLED !==
    "true"
  ) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }
}

// ==========================================
// Resolve Cart Scope Secret
// ==========================================

function getScopeSecret(): Buffer {
  const secret =
    process.env
      .TECHBAZAR_CART_MIGRATION_SECRET;

  if (
    !secret ||
    !/^[a-f0-9]{64}$/.test(secret)
  ) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  return Buffer.from(
    secret,
    "hex",
  );
}

// ==========================================
// Create Session-Bound Cart Scope
// ==========================================

function createScope(
  authToken: string,

  revision: number,
): string {
  return createHmac(
    "sha256",

    getScopeSecret(),
  )
    .update(
      JSON.stringify([
        "techbazar:account-cart-scope:v1",

        authToken,

        revision,
      ]),
    )
    .digest("hex");
}

// ==========================================
// Validate Account Cart Scope
// ==========================================

function assertScope(
  supplied: string,

  authToken: string,

  revision: number,
): void {
  const expected =
    createScope(
      authToken,

      revision,
    );

  if (
    !scopeSchema.safeParse(supplied).success ||
    !timingSafeEqual(
      Buffer.from(supplied, "hex"),

      Buffer.from(expected, "hex"),
    )
  ) {
    throw new AuthError(
      "ACCOUNT_DATA_CONFLICT",
    );
  }
}

// ==========================================
// Convert Saved Record to Snapshot
// ==========================================

function toSnapshot(
  saved: AccountCartResponse,
): AccountCartSnapshot {
  return {
    items: saved.items,

    coupons: saved.coupons,
  };
}

// ==========================================
// Supported Account Cart Features
// ==========================================

function assertSupportedSnapshot(
  snapshot: AccountCartSnapshot,
): void {
  // Staging policy:
  //
  // Customer-specific coupon eligibility
  // requires native customer context.
  //
  // Variation replay also requires
  // verified canonical attributes.
  //
  // Never silently remove these items.

  if (
    snapshot.coupons.length > 0 ||

    snapshot.items.some(
      (item) =>
        item.variation.length > 0,
    )
  ) {
    throw new AuthError(
      "ACCOUNT_CART_RECONCILIATION_REQUIRED",
    );
  }
}

// ==========================================
// Create Identity Verification Callback
// ==========================================

function createIdentityVerifier(
  authToken: string,
): CandidateIdentityVerifier {
  return async (cartToken) => {
    const identity =
      await getWordPressCartMigrationIdentity(
        authToken,

        cartToken,
      );

    return identity.sourceHash;
  };
}

// ==========================================
// Build Public Account Cart Response
// ==========================================

function gatewayResponse(
  cart: Cart,

  authToken: string,

  revision: number,
): AccountGatewayResponse {
  return {
    cart,

    revision,

    scope: createScope(
      authToken,

      revision,
    ),
  };
}

// ==========================================
// Retrieve Guest Source Identity
// ==========================================

async function currentGuestSourceHash(
  request: NextRequest,

  authToken: string,
): Promise<string | undefined> {
  const guestToken =
    getCartToken(request);

  if (!guestToken) {
    return undefined;
  }

  const identity =
    await getWordPressCartMigrationIdentity(
      authToken,

      guestToken,
    );

  return identity.sourceHash;
}

// ==========================================
// Retrieve Customer Account Cart
// ==========================================

export async function readAccountCart(
  request: NextRequest,
): Promise<AccountGatewayResponse> {
  assertGatewayEnabled();

  const owner =
    await requireCustomerCartOwner(
      request,
    );

  const saved =
    await getWordPressAccountCart(
      owner.authToken,
    );

  const snapshot =
    toSnapshot(saved);

  assertSupportedSnapshot(
    snapshot,
  );

  const forbiddenSource =
    await currentGuestSourceHash(
      request,

      owner.authToken,
    );

  const candidate =
    await buildMigrationCandidate(
      snapshot,

      createIdentityVerifier(
        owner.authToken,
      ),

      forbiddenSource,
    );

  return gatewayResponse(
    candidate.result.cart,

    owner.authToken,

    saved.revision,
  );
}

// ==========================================
// Execute Guest-to-Account Cart Migration
// ==========================================

async function migrateGuestCart(
  request: NextRequest,

  authToken: string,

  saved: AccountCartResponse,
): Promise<AccountGatewayResponse> {
  const guestToken =
    getCartToken(request);

  if (!guestToken) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  const identity =
    await getWordPressCartMigrationIdentity(
      authToken,

      guestToken,
    );

  const verifyIdentity =
    createIdentityVerifier(
      authToken,
    );

  // ========================================
  // Check Durable Migration Receipt
  // ========================================

  const status =
    await getWordPressCartMigrationStatus(
      authToken,

      {
        sourceHash:
          identity.sourceHash,
      },
    );

  if (status.committed) {
    const current =
      await getWordPressAccountCart(
        authToken,
      );

    const snapshot =
      toSnapshot(current);

    assertSupportedSnapshot(
      snapshot,
    );

    const candidate =
      await buildMigrationCandidate(
        snapshot,

        verifyIdentity,

        identity.sourceHash,
      );

    return {
      ...gatewayResponse(
        candidate.result.cart,

        authToken,

        current.revision,
      ),

      migration: {
        committed: true,

        replayed: true,
      },
    };
  }

  // ========================================
  // Read Original Guest Cart
  // ========================================

  const guest =
    await getWooCommerceCart(
      guestToken,
    );

  await verifyCandidateSession(
    guest,

    identity.sourceHash,

    verifyIdentity,
  );

  const guestSnapshot =
    createAccountCartSnapshot(
      guest.cart,
    );

  const customerSnapshot =
    toSnapshot(saved);

  assertSupportedSnapshot(
    guestSnapshot,
  );

  assertSupportedSnapshot(
    customerSnapshot,
  );

  // ========================================
  // Build and Validate Combined Cart
  // ========================================

  const plan =
    buildAccountCartMergePlan(
      customerSnapshot,

      guestSnapshot,

      [guest.cart],
    );

  const proposed =
    requireValidMergePlan(plan);

  const candidate =
    await buildMigrationCandidate(
      proposed,

      verifyIdentity,

      identity.sourceHash,
    );

  // ========================================
  // Detect Guest Changes During Preparation
  // ========================================

  const latestGuest =
    await getWooCommerceCart(
      guest.token,
    );

  await verifyCandidateSession(
    latestGuest,

    identity.sourceHash,

    verifyIdentity,
  );

  const latestSnapshot =
    createAccountCartSnapshot(
      latestGuest.cart,
    );

  if (
    snapshotFingerprint(guestSnapshot) !==
    snapshotFingerprint(latestSnapshot)
  ) {
    throw new AuthError(
      "ACCOUNT_DATA_CONFLICT",
    );
  }

  // ========================================
  // Atomically Commit Snapshot and Receipt
  // ========================================

  const committed =
    await commitWordPressCartMigration(
      authToken,

      {
        revision: saved.revision,

        migrationKey:
          identity.migrationKey,

        sourceHash:
          identity.sourceHash,

        items:
          candidate.snapshot.items,

        coupons:
          candidate.snapshot.coupons,
      },
    );

  // Another concurrent request may have
  // committed the migration first.

  if (committed.replayed) {
    const snapshot =
      toSnapshot(committed.cart);

    assertSupportedSnapshot(
      snapshot,
    );

    const currentCandidate =
      await buildMigrationCandidate(
        snapshot,

        verifyIdentity,

        identity.sourceHash,
      );

    return {
      ...gatewayResponse(
        currentCandidate.result.cart,

        authToken,

        committed.cart.revision,
      ),

      migration: {
        committed: true,

        replayed: true,
      },
    };
  }

  return {
    ...gatewayResponse(
      candidate.result.cart,

      authToken,

      committed.cart.revision,
    ),

    migration: {
      committed: true,

      replayed: false,
    },
  };
}

// ==========================================
// Execute Account Cart Mutation
// ==========================================

export async function executeAccountCartAction(
  request: NextRequest,

  action: AccountCartAction,
): Promise<AccountGatewayResponse> {
  assertGatewayEnabled();

  const owner =
    await requireCustomerCartOwner(
      request,
    );

  const saved =
    await getWordPressAccountCart(
      owner.authToken,
    );

  assertScope(
    action.scope,

    owner.authToken,

    saved.revision,
  );

  // Migration is an explicit operation.
  // Reading the cart never triggers a merge.

  if (action.action === "migrate") {
    return migrateGuestCart(
      request,

      owner.authToken,

      saved,
    );
  }

  const snapshot =
    toSnapshot(saved);

  assertSupportedSnapshot(
    snapshot,
  );

  const verifyIdentity =
    createIdentityVerifier(
      owner.authToken,
    );

  const forbiddenSource =
    await currentGuestSourceHash(
      request,

      owner.authToken,
    );

  const candidate =
    await buildMigrationCandidate(
      snapshot,

      verifyIdentity,

      forbiddenSource,
    );

  let result =
    candidate.result;

  // ========================================
  // Execute Validated Mutation
  // ========================================

  switch (action.action) {
    case "add": {
      if (
        action.input.variation?.length
      ) {
        throw new AuthError(
          "ACCOUNT_CART_RECONCILIATION_REQUIRED",
        );
      }

      result =
        await addWooCommerceCartItem(
          result.token,

          action.input,
        );

      break;
    }

    case "update": {
      const existing =
        result.cart.items.some(
          (item) =>
            item.key === action.input.key,
        );

      if (!existing) {
        throw new AuthError(
          "ACCOUNT_DATA_CONFLICT",
        );
      }

      result =
        await updateWooCommerceCartItem(
          result.token,

          action.input,
        );

      break;
    }

    case "remove": {
      const existing =
        result.cart.items.some(
          (item) =>
            item.key === action.input.key,
        );

      if (!existing) {
        throw new AuthError(
          "ACCOUNT_DATA_CONFLICT",
        );
      }

      result =
        await removeWooCommerceCartItem(
          result.token,

          action.input,
        );

      break;
    }
  }

  // ========================================
  // Validate Final Candidate
  // ========================================

  await verifyCandidateSession(
    result,

    candidate.sourceHash,

    verifyIdentity,
  );

  result =
    await getWooCommerceCart(
      result.token,
    );

  await verifyCandidateSession(
    result,

    candidate.sourceHash,

    verifyIdentity,
  );

  const updated =
    createAccountCartSnapshot(
      result.cart,
    );

  assertSupportedSnapshot(
    updated,
  );

  // ========================================
  // Save Using Expected Revision
  // ========================================

  const persisted =
    await saveWordPressAccountCart(
      owner.authToken,

      {
        revision: saved.revision,

        items: updated.items,

        coupons: updated.coupons,
      },
    );

  return gatewayResponse(
    result.cart,

    owner.authToken,

    persisted.revision,
  );
}
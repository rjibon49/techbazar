import "server-only";

import { AuthError } from "@/lib/auth/errors";

import {
  getWooCommerceCart,
  addWooCommerceCartItem,
  applyWooCommerceCartCoupon,
  type CartApiResponse,
} from "@/lib/woocommerce/cart";

import {
  accountCartSnapshotSchema,
  type AccountCartSnapshot,
} from "./account-schemas";

import {
  accountCartItemKey,
  createAccountCartSnapshot,
} from "./account-reconciliation";

// ==========================================
// Candidate Cart Types
// ==========================================

export type CandidateIdentityVerifier = (
  token: string,
) => Promise<string>;

export interface CartMigrationCandidate {
  result: CartApiResponse;

  snapshot: AccountCartSnapshot;

  sourceHash: string;
}

// ==========================================
// Stable Snapshot Comparison
// ==========================================

export function snapshotFingerprint(
  snapshot: AccountCartSnapshot,
): string {
  const items = snapshot.items
    .map((item) => ({
      key: accountCartItemKey(item),

      quantity: item.quantity,
    }))
    .sort((first, second) => {
      if (first.key < second.key) {
        return -1;
      }

      if (first.key > second.key) {
        return 1;
      }

      return 0;
    });

  const coupons = [
    ...new Set(
      snapshot.coupons.map(
        (code) => code.toLowerCase(),
      ),
    ),
  ].sort();

  return JSON.stringify({
    items,

    coupons,
  });
}

// ==========================================
// Verify Candidate Cart Session
// ==========================================

export async function verifyCandidateSession(
  result: CartApiResponse,

  expectedSourceHash: string,

  verifyIdentity: CandidateIdentityVerifier,
): Promise<void> {
  const actual =
    await verifyIdentity(result.token);

  if (actual !== expectedSourceHash) {
    throw new AuthError(
      "ACCOUNT_CART_RECONCILIATION_REQUIRED",
    );
  }
}

// ==========================================
// Build Isolated WooCommerce Candidate
// ==========================================

export async function buildMigrationCandidate(
  proposed: AccountCartSnapshot,

  verifyIdentity: CandidateIdentityVerifier,

  forbiddenSourceHash?: string,
): Promise<CartMigrationCandidate> {
  const parsed =
    accountCartSnapshotSchema.safeParse(
      proposed,
    );

  if (!parsed.success) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  const snapshot = parsed.data;

  // Canonical variation replay is not
  // enabled until its mapping is verified.

  if (
    snapshot.items.some(
      (item) => item.variation.length > 0,
    )
  ) {
    throw new AuthError(
      "ACCOUNT_CART_RECONCILIATION_REQUIRED",
    );
  }

  // Create a fresh session without
  // forwarding the original cart token.

  let result =
    await getWooCommerceCart();

  if (
    result.cart.items.length !== 0 ||
    result.cart.coupons.length !== 0
  ) {
    throw new AuthError(
      "ACCOUNT_CART_RECONCILIATION_REQUIRED",
    );
  }

  const sourceHash =
    await verifyIdentity(
      result.token,
    );

  // The candidate must not reuse
  // the source guest cart session.

  if (
    forbiddenSourceHash &&
    sourceHash === forbiddenSourceHash
  ) {
    throw new AuthError(
      "ACCOUNT_CART_RECONCILIATION_REQUIRED",
    );
  }

  // Restore products into the candidate.

  for (const item of snapshot.items) {
    result =
      await addWooCommerceCartItem(
        result.token,

        {
          id: item.id,

          quantity: item.quantity,
        },
      );

    await verifyCandidateSession(
      result,

      sourceHash,

      verifyIdentity,
    );
  }

  // Restore coupon codes.

  for (const code of snapshot.coupons) {
    result =
      await applyWooCommerceCartCoupon(
        result.token,

        { code },
      );

    await verifyCandidateSession(
      result,

      sourceHash,

      verifyIdentity,
    );
  }

  // Retrieve final authoritative cart.

  result =
    await getWooCommerceCart(
      result.token,
    );

  await verifyCandidateSession(
    result,

    sourceHash,

    verifyIdentity,
  );

  const actual =
    createAccountCartSnapshot(
      result.cart,
    );

  if (
    snapshotFingerprint(snapshot) !==
    snapshotFingerprint(actual)
  ) {
    throw new AuthError(
      "ACCOUNT_CART_RECONCILIATION_REQUIRED",
    );
  }

  return {
    result,

    snapshot: actual,

    sourceHash,
  };
}
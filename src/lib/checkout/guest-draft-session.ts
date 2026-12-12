import "server-only";

import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
} from "node:crypto";

import type {
  NextRequest,
  NextResponse,
} from "next/server";

import { env } from "@/config/env";

import {
  AuthError,
} from "@/lib/auth/errors";

import {
  resolveCartOwner,
} from "@/lib/cart/account-owner";

import {
  getCartToken,
} from "@/lib/cart/session";

import {
  CheckoutGatewayError,
} from "./gateway";

import type {
  SaveCheckoutDraft,
} from "./draft-schemas";

import {
  GUEST_DRAFT_CONFIG,
  guestDraftRecordSchema,

  type GuestDraftRecord,
  type GuestDraftResponse,
} from "./guest-draft-schemas";

// ==========================================
// Cookie Configuration
// ==========================================

const COOKIE_NAME =
  env.APP_ENV === "development"
    ? "techbazar_guest_checkout"
    : "__Host-techbazar_guest_checkout";

const ENCRYPTION_ALGORITHM =
  "aes-256-gcm";

const ASSOCIATED_DATA = Buffer.from(
  "techbazar-guest-checkout-v1",
  "utf8",
);

// ==========================================
// Feature Availability
// ==========================================

export function assertGuestDraftEnabled(): void {
  if (
    process.env.NODE_ENV !== "development" ||
    env.APP_ENV !== "development" ||
    process.env.TECHBAZAR_GUEST_DRAFT_ENABLED !== "true"
  ) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }
}

// ==========================================
// Encryption Secret
// ==========================================

function getSecret(): Buffer {
  const secret =
    process.env.TECHBAZAR_GUEST_DRAFT_SECRET;

  if (
    !secret ||
    !/^[a-fA-F0-9]{64}$/.test(secret)
  ) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  return Buffer.from(secret, "hex");
}

// ==========================================
// Bind Draft to Browser Cart
// ==========================================

function createCartBinding(
  token: string,
): string {
  try {
    const parts = token.split(".");

    if (parts.length !== 3) {
      throw new Error(
        "Invalid cart token.",
      );
    }

    const payload: unknown = JSON.parse(
      Buffer.from(
        parts[1],
        "base64url",
      ).toString("utf8"),
    );

    if (
      typeof payload !== "object" ||
      payload === null
    ) {
      throw new Error(
        "Invalid cart identity.",
      );
    }

    const claims =
      payload as Record<string, unknown>;

    const userId = claims.user_id;

    if (
      typeof userId !== "string" ||
      !/^t_[A-Za-z0-9_-]{16,64}$/.test(
        userId,
      )
    ) {
      throw new Error(
        "Invalid guest identity.",
      );
    }

    return createHmac(
      "sha256",
      getSecret(),
    )
      .update(
        `guest-draft:${userId}`,
      )
      .digest("hex");

  } catch {
    throw new CheckoutGatewayError(
      "GUEST_DRAFT_SESSION_INVALID",
      409,
      "Your shopping session is unavailable.",
    );
  }
}

// ==========================================
// Require Guest Checkout
// ==========================================

async function requireGuestBinding(
  request: NextRequest,
): Promise<string> {
  assertGuestDraftEnabled();

  const owner =
    await resolveCartOwner(
      request,
    );

  if (owner.kind !== "guest") {
    throw new CheckoutGatewayError(
      "GUEST_DRAFT_NOT_ALLOWED",
      409,
      "Use your account checkout draft instead.",
    );
  }

  const token =
    getCartToken(request);

  if (!token) {
    throw new CheckoutGatewayError(
      "CHECKOUT_CART_REQUIRED",
      409,
      "Return to your shopping cart first.",
    );
  }

  return createCartBinding(token);
}

// ==========================================
// Encrypt Guest Draft
// ==========================================

function encryptRecord(
  record: GuestDraftRecord,
): string {
  const iv = randomBytes(12);

  const cipher = createCipheriv(
    ENCRYPTION_ALGORITHM,
    getSecret(),
    iv,
  );

  cipher.setAAD(
    ASSOCIATED_DATA,
  );

  const encrypted = Buffer.concat([
    cipher.update(
      JSON.stringify(record),
      "utf8",
    ),

    cipher.final(),
  ]);

  const tag =
    cipher.getAuthTag();

  return [
    "v1",

    iv.toString("base64url"),

    tag.toString("base64url"),

    encrypted.toString("base64url"),
  ].join(".");
}

// ==========================================
// Decrypt Guest Draft
// ==========================================

function decryptRecord(
  value: string,
): GuestDraftRecord | null {
  try {
    if (
      value.length >
      GUEST_DRAFT_CONFIG.maximumCookieBytes
    ) {
      return null;
    }

    const parts =
      value.split(".");

    if (
      parts.length !== 4 ||
      parts[0] !== "v1"
    ) {
      return null;
    }

    const iv = Buffer.from(
      parts[1],
      "base64url",
    );

    const tag = Buffer.from(
      parts[2],
      "base64url",
    );

    const encrypted = Buffer.from(
      parts[3],
      "base64url",
    );

    if (
      iv.length !== 12 ||
      tag.length !== 16
    ) {
      return null;
    }

    const decipher =
      createDecipheriv(
        ENCRYPTION_ALGORITHM,
        getSecret(),
        iv,
      );

    decipher.setAAD(
      ASSOCIATED_DATA,
    );

    decipher.setAuthTag(tag);

    const plaintext =
      Buffer.concat([
        decipher.update(
          encrypted,
        ),

        decipher.final(),
      ]).toString("utf8");

    const parsed =
      guestDraftRecordSchema.safeParse(
        JSON.parse(plaintext),
      );

    if (!parsed.success) {
      return null;
    }

    const now = Math.floor(
      Date.now() / 1000,
    );

    if (
      parsed.data.expiresAt <= now ||
      parsed.data.issuedAt > now
    ) {
      return null;
    }

    return parsed.data;

  } catch {
    return null;
  }
}

// ==========================================
// Read Existing Guest Record
// ==========================================

function readRecord(
  request: NextRequest,
  cartBinding: string,
): GuestDraftRecord | null {
  const cookie =
    request.cookies.get(
      COOKIE_NAME,
    )?.value;

  if (!cookie) {
    return null;
  }

  const record =
    decryptRecord(cookie);

  if (
    !record ||
    record.cartBinding !== cartBinding
  ) {
    return null;
  }

  return record;
}

// ==========================================
// Guest Draft Response
// ==========================================

function serializeRecord(
  record: GuestDraftRecord | null,
): GuestDraftResponse {
  return {
    ownerId: null,

    revision:
      record?.revision ?? 0,

    draft: record
      ? {
          ...record.draft,

          shipping_methods: [],

          accept_terms: false,
        }
      : null,

    updatedAt: record
      ? new Date(
          record.issuedAt * 1000,
        ).toISOString()
      : null,
  };
}

// ==========================================
// Retrieve Guest Draft
// ==========================================

export async function readGuestDraft(
  request: NextRequest,
): Promise<GuestDraftResponse> {
  const binding =
    await requireGuestBinding(
      request,
    );

  return serializeRecord(
    readRecord(
      request,
      binding,
    ),
  );
}

// ==========================================
// Save Guest Draft
// ==========================================

export async function prepareGuestDraft(
  request: NextRequest,
  input: SaveCheckoutDraft,
): Promise<{
  result: GuestDraftResponse;
  encrypted: string;
}> {
  const binding =
    await requireGuestBinding(
      request,
    );

  const current =
    readRecord(
      request,
      binding,
    );

  const revision =
    current?.revision ?? 0;

  if (
    input.revision !== revision
  ) {
    throw new CheckoutGatewayError(
      "CHECKOUT_DRAFT_CONFLICT",
      409,
      "Checkout information has changed. Reload your saved draft.",
    );
  }

  const now = Math.floor(
    Date.now() / 1000,
  );

  const record =
    guestDraftRecordSchema.parse({
      version: 1,

      cartBinding: binding,

      revision: revision + 1,

      draft: {
        ...input.draft,

        shipping_methods: [],

        accept_terms: false,
      },

      issuedAt: now,

      expiresAt:
        now +
        GUEST_DRAFT_CONFIG.lifetimeSeconds,
    });

  const encrypted =
    encryptRecord(record);

  if (
    Buffer.byteLength(
      encrypted,
      "utf8",
    ) >
    GUEST_DRAFT_CONFIG.maximumCookieBytes
  ) {
    throw new CheckoutGatewayError(
      "GUEST_DRAFT_TOO_LARGE",
      413,
      "Checkout information is too large to save in this browser.",
    );
  }

  return {
    result:
      serializeRecord(record),

    encrypted,
  };
}

// ==========================================
// Set Guest Draft Cookie
// ==========================================

export function setGuestDraftCookie(
  response: NextResponse,
  encrypted: string,
): void {
  response.cookies.set({
    name: COOKIE_NAME,

    value: encrypted,

    httpOnly: true,

    secure:
      env.APP_ENV !== "development",

    sameSite: "lax",

    path: "/",

    maxAge:
      GUEST_DRAFT_CONFIG.lifetimeSeconds,
  });
}

// ==========================================
// Clear Guest Draft Cookie
// ==========================================

export function clearGuestDraftCookie(
  response: NextResponse,
): void {
  response.cookies.set({
    name: COOKIE_NAME,

    value: "",

    httpOnly: true,

    secure:
      env.APP_ENV !== "development",

    sameSite: "lax",

    path: "/",

    maxAge: 0,
  });
}
import "server-only";

import {
  randomBytes,
  createHmac,
} from "node:crypto";

import type {
  NextRequest,
  NextResponse,
} from "next/server";

import { env } from "@/config/env";

import { AuthError } from "@/lib/auth/errors";

// ==========================================
// Guest Cart Identity Configuration
// ==========================================

const production =
  env.APP_ENV !== "development";

export const GUEST_CART_ID_COOKIE =
  production
    ? "__Host-techbazar_guest_cart_id"
    : "techbazar_guest_cart_id";

const MAX_AGE =
  48 * 60 * 60;

// ==========================================
// Validate Guest Identity
// ==========================================

export function isValidGuestCartId(
  value: unknown,
): value is string {
  return (
    typeof value === "string" &&
    /^[A-Za-z0-9_-]{43}$/.test(value)
  );
}

// ==========================================
// Generate Guest Identity
// ==========================================

export function createGuestCartId(): string {
  return randomBytes(32)
    .toString("base64url");
}

// ==========================================
// Read Guest Identity
// ==========================================

export function getGuestCartId(
  request: NextRequest,
): string | null {
  const value =
    request.cookies.get(
      GUEST_CART_ID_COOKIE,
    )?.value;

  return isValidGuestCartId(value)
    ? value
    : null;
}

// ==========================================
// Set Guest Identity Cookie
// ==========================================

export function setGuestCartId(
  response: NextResponse,

  value: string,
): void {
  if (!isValidGuestCartId(value)) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  response.cookies.set({
    name: GUEST_CART_ID_COOKIE,

    value,

    httpOnly: true,

    secure: production,

    sameSite: "lax",

    path: "/",

    maxAge: MAX_AGE,
  });
}

// ==========================================
// Clear Guest Identity
// ==========================================

export function clearGuestCartId(
  response: NextResponse,
): void {
  response.cookies.set({
    name: GUEST_CART_ID_COOKIE,

    value: "",

    httpOnly: true,

    secure: production,

    sameSite: "lax",

    path: "/",

    maxAge: 0,
  });
}

// ==========================================
// Resolve Migration Secret
// ==========================================

function migrationSecret(): Buffer {
  const value =
    process.env
      .TECHBAZAR_CART_MIGRATION_SECRET;

  if (
    !value ||
    !/^[a-f0-9]{64}$/.test(value)
  ) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  return Buffer.from(
    value,
    "hex",
  );
}

// ==========================================
// Generate Guest Source Fingerprint
// ==========================================

export function guestCartSourceHash(
  guestId: string,
): string {
  if (!isValidGuestCartId(guestId)) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  return createHmac(
    "sha256",

    migrationSecret(),
  )
    .update(
      `techbazar:guest-cart:v1:${guestId}`,
    )
    .digest("hex");
}

// ==========================================
// Generate Customer Migration Identifier
// ==========================================

export function cartMigrationKey(
  guestId: string,

  customerId: number,
): string {
  if (
    !isValidGuestCartId(guestId) ||
    !Number.isSafeInteger(customerId) ||
    customerId <= 0
  ) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  return createHmac(
    "sha256",

    migrationSecret(),
  )
    .update(
      `techbazar:cart-migration:v1:${customerId}:${guestId}`,
    )
    .digest("hex");
}
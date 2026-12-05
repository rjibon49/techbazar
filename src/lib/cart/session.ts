import "server-only";

import type {
  NextRequest,
  NextResponse,
} from "next/server";

import { env } from "@/config/env";

// ==========================================
// Session Configuration
// ==========================================

export const CART_COOKIE_NAME =
  "techbazar_cart_token";

const CART_COOKIE_MAX_AGE =
  48 * 60 * 60;

// ==========================================
// Cart Token Validation
// ==========================================

export function isValidCartToken(
  value: unknown,
): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 3500 &&
    /^[A-Za-z0-9._~-]+$/.test(value)
  );
}

// ==========================================
// Read Existing Cart Session
// ==========================================

export function getCartToken(
  request: NextRequest,
): string | null {
  const token = request.cookies.get(
    CART_COOKIE_NAME,
  )?.value;

  return isValidCartToken(token)
    ? token
    : null;
}

// ==========================================
// Store Cart Session
// ==========================================

export function setCartToken(
  response: NextResponse,
  token: string,
): void {
  if (!isValidCartToken(token)) {
    throw new Error(
      "Invalid cart session token",
    );
  }

  response.cookies.set({
    name: CART_COOKIE_NAME,

    value: token,

    httpOnly: true,

    secure: env.APP_ENV !== "development",

    sameSite: "lax",

    path: "/",

    maxAge: CART_COOKIE_MAX_AGE,
  });
}

// ==========================================
// Clear Cart Session
// ==========================================

export function clearCartToken(
  response: NextResponse,
): void {
  response.cookies.set({
    name: CART_COOKIE_NAME,

    value: "",

    httpOnly: true,

    secure: env.APP_ENV !== "development",

    sameSite: "lax",

    path: "/",

    maxAge: 0,
  });
}
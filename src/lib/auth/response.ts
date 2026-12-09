import "server-only";

import { NextResponse } from "next/server";

import {
  AUTH_ERRORS,
  AuthError,
  type AuthErrorCode,
  type AuthErrorResponse,
} from "./errors";

// ==========================================
// Authentication Response Headers
// ==========================================

const AUTH_RESPONSE_HEADERS = {
  "Cache-Control":
    "private, no-store, max-age=0",

  Pragma: "no-cache",

  Expires: "0",

  Vary: "Cookie",

  "X-Robots-Tag":
    "noindex, nofollow",

  "X-Content-Type-Options":
    "nosniff",
};

// ==========================================
// Private Authentication JSON Response
// ==========================================

export function authJson<T>(
  data: T,
  status = 200,
): NextResponse<T> {
  return NextResponse.json(data, {
    status,

    headers:
      AUTH_RESPONSE_HEADERS,
  });
}

// ==========================================
// Authentication Error Response
// ==========================================

export function authErrorResponse(
  code: AuthErrorCode,
): NextResponse<AuthErrorResponse> {
  const definition =
    AUTH_ERRORS[code];

  return authJson(
    {
      error: definition.message,

      code,
    },

    definition.status,
  );
}

// ==========================================
// Authentication Error Handler
// ==========================================

export function handleAuthError(
  error: unknown,
): NextResponse<AuthErrorResponse> {
  if (error instanceof AuthError) {
    return authErrorResponse(
      error.code,
    );
  }

  if (
    error instanceof Error &&
    (
      error.name === "TimeoutError" ||
      error.name === "AbortError"
    )
  ) {
    return authErrorResponse(
      "AUTH_TIMEOUT",
    );
  }

  // Do not expose raw upstream errors,
  // credentials, tokens or customer data.

  return authErrorResponse(
    "AUTH_UNAVAILABLE",
  );
}
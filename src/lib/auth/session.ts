import "server-only";

import type {
  NextRequest,
  NextResponse,
} from "next/server";

import { env } from "@/config/env";

import { AUTH_CONFIG } from "./config";

import {
  authSessionTokenSchema,
} from "./schemas";

import { AuthError } from "./errors";

// ==========================================
// Session Cookie Configuration
// ==========================================

const production =
  env.APP_ENV !== "development";

export const AUTH_COOKIE_NAME =
  production
    ? AUTH_CONFIG.cookie.productionName
    : AUTH_CONFIG.cookie.name;

// ==========================================
// Authentication Cookie Options
// ==========================================

function cookieOptions() {
  return {
    httpOnly: true,

    secure: production,

    sameSite: "lax" as const,

    path: AUTH_CONFIG.cookie.path,
  };
}

// ==========================================
// Validate Session Token
// ==========================================

export function isValidAuthToken(
  token: unknown,
): token is string {
  return authSessionTokenSchema
    .safeParse(token)
    .success;
}

// ==========================================
// Retrieve Authentication Session Token
// ==========================================

export function getAuthToken(
  request: NextRequest,
): string | null {
  const token =
    request.cookies.get(
      AUTH_COOKIE_NAME,
    )?.value;

  return isValidAuthToken(token)
    ? token
    : null;
}

// ==========================================
// Check Whether Session Cookie Exists
// ==========================================

export function hasAuthCookie(
  request: NextRequest,
): boolean {
  return request.cookies.has(
    AUTH_COOKIE_NAME,
  );
}

// ==========================================
// Set Authentication Session Cookie
// ==========================================

export function setAuthCookie(
  response: NextResponse,

  token: string,

  expiresAt: string,

  rememberMe = false,
): void {
  if (!isValidAuthToken(token)) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  const expiresAtMs =
    Date.parse(expiresAt);

  const remainingSeconds =
    Math.floor(
      (expiresAtMs - Date.now()) / 1000,
    );

  const maximumLifetime =
    rememberMe
      ? AUTH_CONFIG.session.rememberMaxAge
      : AUTH_CONFIG.session.normalMaxAge;

  if (
    !Number.isFinite(expiresAtMs) ||
    remainingSeconds <= 0 ||
    remainingSeconds > maximumLifetime + 60
  ) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  response.cookies.set(
    AUTH_COOKIE_NAME,
    token,
    {
      ...cookieOptions(),

      ...(rememberMe
        ? {
            maxAge: Math.min(
              remainingSeconds,
              maximumLifetime,
            ),
          }
        : {}),
    },
  );
}

// ==========================================
// Clear Authentication Session Cookie
// ==========================================

export function clearAuthCookie(
  response: NextResponse,
): void {
  response.cookies.set(
    AUTH_COOKIE_NAME,
    "",
    {
      ...cookieOptions(),

      maxAge: 0,

      expires: new Date(0),
    },
  );
}
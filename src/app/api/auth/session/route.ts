import type {
  NextRequest,
} from "next/server";

import {
  validateAuthRequest,
} from "@/lib/auth/request";

import {
  authJson,
  handleAuthError,
} from "@/lib/auth/response";

import {
  AuthError,
} from "@/lib/auth/errors";

import {
  getAuthToken,
  hasAuthCookie,
  clearAuthCookie,
} from "@/lib/auth/session";

import {
  getWordPressAuthSession,
} from "@/lib/auth/wordpress";

import type {
  AuthSessionResponse,
} from "@/lib/auth/schemas";

// ==========================================
// Guest Session Response
// ==========================================

const GUEST_SESSION:
  AuthSessionResponse = {
    authenticated: false,

    customer: null,
  };

// ==========================================
// GET Authentication Session
// ==========================================

export async function GET(
  request: NextRequest,
) {
  try {
    validateAuthRequest(request);

    const token =
      getAuthToken(request);

    // ======================================
    // Guest Customer
    // ======================================

    if (!token) {
      const response =
        authJson(GUEST_SESSION);

      // Remove malformed or empty cookies.

      if (hasAuthCookie(request)) {
        clearAuthCookie(response);
      }

      return response;
    }

    // ======================================
    // Verify Session with WordPress
    // ======================================

    const session =
      await getWordPressAuthSession(
        token,
      );

    if (!session.authenticated) {
      const response =
        authJson(GUEST_SESSION);

      clearAuthCookie(response);

      return response;
    }

    return authJson(session);
  } catch (error) {
    // ======================================
    // Expired or Revoked Customer Session
    // ======================================

    if (
      error instanceof AuthError &&
      error.code === "SESSION_EXPIRED"
    ) {
      const response =
        authJson(GUEST_SESSION);

      clearAuthCookie(response);

      return response;
    }

    // Preserve cookies during temporary
    // upstream service failures.

    return handleAuthError(error);
  }
}
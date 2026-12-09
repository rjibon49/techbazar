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
  clearAuthCookie,
} from "@/lib/auth/session";

import {
  revokeWordPressAuthSession,
} from "@/lib/auth/wordpress";

// ==========================================
// Customer Logout API
// ==========================================

export async function POST(
  request: NextRequest,
) {
  try {
    validateAuthRequest(
      request,
      true,
    );

    const token =
      getAuthToken(request);

    // ======================================
    // Revoke Existing Server Session
    // ======================================

    if (token) {
      try {
        await revokeWordPressAuthSession(
          token,
        );
      } catch (error) {
        if (
          !(
            error instanceof AuthError &&
            error.code === "SESSION_EXPIRED"
          )
        ) {
          throw error;
        }
      }
    }

    // ======================================
    // Clear Authentication Cookie
    // ======================================

    const response =
      authJson({
        success: true,
      });

    clearAuthCookie(response);

    return response;
  } catch (error) {
    return handleAuthError(error);
  }
}

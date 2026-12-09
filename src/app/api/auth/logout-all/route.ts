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
  logoutAllWordPressSessions,
} from "@/lib/auth/wordpress";

// ==========================================
// Logout All Customer Devices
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

    if (!token) {
      throw new AuthError(
        "AUTH_REQUIRED",
      );
    }

    // ======================================
    // Revoke All Server-side Sessions
    // ======================================

    await logoutAllWordPressSessions(
      token,
    );

    // ======================================
    // Clear Current Browser Cookie
    // ======================================

    const response =
      authJson({
        success: true,
      });

    clearAuthCookie(response);

    return response;
  } catch (error) {
    if (
      error instanceof AuthError &&
      error.code === "SESSION_EXPIRED"
    ) {
      const response =
        handleAuthError(error);

      clearAuthCookie(response);

      return response;
    }

    return handleAuthError(error);
  }
}

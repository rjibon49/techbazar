import type {
  NextRequest,
} from "next/server";

import {
  validateAuthRequest,
  readAuthJsonBody,
} from "@/lib/auth/request";

import {
  authJson,
  handleAuthError,
} from "@/lib/auth/response";

import {
  AuthError,
} from "@/lib/auth/errors";

import {
  loginSchema,
  type LoginResponse,
} from "@/lib/auth/schemas";

import {
  getTrustedClientIp,
} from "@/lib/auth/client-ip";

import {
  getAuthToken,
  setAuthCookie,
} from "@/lib/auth/session";

import {
  loginWordPressCustomer,
  revokeWordPressAuthSession,
} from "@/lib/auth/wordpress";

// ==========================================
// Customer Login API
// ==========================================

export async function POST(
  request: NextRequest,
) {
  try {
    // ======================================
    // Login Feature Gate
    // ======================================

    if (
      process.env.TECHBAZAR_LOGIN_ENABLED !==
      "true"
    ) {
      throw new AuthError(
        "AUTH_UNAVAILABLE",
      );
    }

    // ======================================
    // Validate Request
    // ======================================

    validateAuthRequest(
      request,
      true,
    );

    const body =
      await readAuthJsonBody(request);

    const parsed =
      loginSchema.safeParse(body);

    if (!parsed.success) {
      throw new AuthError(
        "INVALID_INPUT",
      );
    }

    // ======================================
    // Resolve Trusted Client IP
    // ======================================

    const clientIp =
      getTrustedClientIp(request);

    const previousToken =
      getAuthToken(request) ?? undefined;

    // ======================================
    // Authenticate Customer
    // ======================================

    const session =
      await loginWordPressCustomer(
        parsed.data,

        clientIp,

        previousToken,
      );

    try {
      if (
        session.rememberMe !==
        parsed.data.rememberMe
      ) {
        throw new AuthError(
          "AUTH_UNAVAILABLE",
        );
      }

      // ====================================
      // Safe Public Customer Response
      // ====================================

      const payload: LoginResponse = {
        authenticated: true,

        customer: session.customer,

        expiresAt: session.expiresAt,
      };

      const response =
        authJson(payload);

      // ====================================
      // Set Secure HttpOnly Cookie
      // ====================================

      setAuthCookie(
        response,

        session.token,

        session.expiresAt,

        session.rememberMe,
      );

      return response;
    } catch (error) {
      // Attempt to revoke an unused session
      // if local response creation fails.

      await revokeWordPressAuthSession(
        session.token,
      ).catch(() => undefined);

      throw error;
    }
  } catch (error) {
    return handleAuthError(error);
  }
}

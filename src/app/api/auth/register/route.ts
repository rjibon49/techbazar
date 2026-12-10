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
  registerSchema,
} from "@/lib/auth/schemas";

import {
  getTrustedClientIp,
} from "@/lib/auth/client-ip";

import {
  registerWordPressCustomer,
  resendWordPressVerification,
} from "@/lib/auth/wordpress";

// ==========================================
// Customer Registration API
// ==========================================

export async function POST(
  request: NextRequest,
) {
  try {
    // Both registration and verification
    // must be enabled.

    if (
      process.env
        .TECHBAZAR_REGISTRATION_ENABLED !== "true" ||

      process.env
        .TECHBAZAR_VERIFICATION_ENABLED !== "true"
    ) {
      throw new AuthError(
        "AUTH_UNAVAILABLE",
      );
    }

    // ======================================
    // Request Security
    // ======================================

    validateAuthRequest(
      request,

      true,
    );

    const body =
      await readAuthJsonBody(request);

    const parsed =
      registerSchema.safeParse(body);

    if (!parsed.success) {
      throw new AuthError(
        "INVALID_INPUT",
      );
    }

    const clientIp =
      getTrustedClientIp(request);

    // ======================================
    // Register Customer
    // ======================================

    const result =
      await registerWordPressCustomer(
        parsed.data,

        clientIp,
      );

    // ======================================
    // Request Initial Verification OTP
    // ======================================

    try {
      await resendWordPressVerification(
        {
          email: parsed.data.email,
        },

        clientIp,
      );
    } catch {
      // Registration may already have
      // completed successfully.
      //
      // Do not report registration failure
      // because OTP delivery could not
      // be initiated.
      //
      // The customer can use the
      // resend-verification endpoint.

      console.warn(
        "[TechBazar Auth] Initial verification request unavailable.",
      );
    }

    // Do not create an authenticated session.

    return authJson(
      result,

      202,
    );
  } catch (error) {
    return handleAuthError(error);
  }
}
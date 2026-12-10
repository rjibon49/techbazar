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
  resendVerificationSchema,
} from "@/lib/auth/schemas";

import {
  getTrustedClientIp,
} from "@/lib/auth/client-ip";

import {
  resendWordPressVerification,
} from "@/lib/auth/wordpress";

import {
  assertPendingRegistrationEnabled,
  requireRegistrationContext,
  setRegistrationCookie,
  markVerificationRequested,
  registrationResendAfter,
} from "@/lib/auth/pending-registration";

// ==========================================
// Resend Registration Verification Code
// ==========================================

export async function POST(
  request: NextRequest,
) {
  try {
    assertPendingRegistrationEnabled();

    validateAuthRequest(
      request,

      true,
    );

    const parsed =
      resendVerificationSchema.safeParse(
        await readAuthJsonBody(request),
      );

    if (!parsed.success) {
      throw new AuthError(
        "INVALID_INPUT",
      );
    }

    const context =
      requireRegistrationContext(
        request,

        parsed.data.email,
      );

    if (
      registrationResendAfter(
        context,
      ) > 0
    ) {
      throw new AuthError(
        "RATE_LIMITED",
      );
    }

    const result =
      await resendWordPressVerification(
        {
          email: context.email,
        },

        getTrustedClientIp(request),

        context.token,
      );

    const response =
      authJson(
        result,

        202,
      );

    setRegistrationCookie(
      response,

      markVerificationRequested(
        context,
      ),
    );

    return response;
  } catch (error) {
    return handleAuthError(error);
  }
}
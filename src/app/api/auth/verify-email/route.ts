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
  verifyEmailSchema,
} from "@/lib/auth/schemas";

import {
  getTrustedClientIp,
} from "@/lib/auth/client-ip";

import {
  verifyWordPressCustomerEmail,
} from "@/lib/auth/wordpress";

import {
  assertPendingRegistrationEnabled,
  readRegistrationContext,
  requireRegistrationContext,
  registrationResendAfter,
  clearRegistrationCookie,
} from "@/lib/auth/pending-registration";

// ==========================================
// GET — Retrieve Registration Context
// ==========================================

export async function GET(
  request: NextRequest,
) {
  try {
    assertPendingRegistrationEnabled();

    validateAuthRequest(request);

    const context =
      readRegistrationContext(request);

    return authJson({
      email:
        context?.email ?? null,

      resendAfter:
        context

          ? registrationResendAfter(
              context,
            )

          : 0,
    });
  } catch (error) {
    return handleAuthError(error);
  }
}

// ==========================================
// POST — Verify Email and Activate Account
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
      verifyEmailSchema.safeParse(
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

    const result =
      await verifyWordPressCustomerEmail(
        {
          ...parsed.data,

          email: context.email,
        },

        getTrustedClientIp(request),

        context.token,
      );

    const response =
      authJson(result);

    // A successful verification consumes
    // the pending registration context.

    clearRegistrationCookie(
      response,
    );

    return response;
  } catch (error) {
    return handleAuthError(error);
  }
}
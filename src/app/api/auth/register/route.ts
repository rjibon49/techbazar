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
} from "@/lib/auth/wordpress";

import {
  assertPendingRegistrationEnabled,
  createRegistrationContext,
  setRegistrationCookie,
  markVerificationRequested,
} from "@/lib/auth/pending-registration";

// ==========================================
// Customer Registration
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
      registerSchema.safeParse(
        await readAuthJsonBody(request),
      );

    if (!parsed.success) {
      throw new AuthError(
        "INVALID_INPUT",
      );
    }

    // Create a unique registration attempt.

    const context =
      createRegistrationContext(
        parsed.data.email,
      );

    // WordPress stores the pending registration
    // and requests the initial verification email.

    const result =
      await registerWordPressCustomer(
        {
          ...parsed.data,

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
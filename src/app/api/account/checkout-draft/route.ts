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

import { AuthError } from "@/lib/auth/errors";

import {
  CheckoutGatewayError,
} from "@/lib/checkout/gateway";

import {
  saveCheckoutDraftSchema,
} from "@/lib/checkout/draft-schemas";

import {
  requestCheckoutDraft,
} from "@/lib/checkout/draft-gateway";

// ==========================================
// Error Handler
// ==========================================

function handleDraftError(error: unknown) {

  if (error instanceof CheckoutGatewayError) {

    return authJson(
      {
        error: error.message,
        code: error.code,
      },
      error.status,
    );
  }

  return handleAuthError(error);
}

// ==========================================
// GET — Retrieve Checkout Draft
// ==========================================

export async function GET(
  request: NextRequest,
) {

  try {

    validateAuthRequest(request);

    const result =
      await requestCheckoutDraft(request);

    return authJson(result);

  } catch (error) {

    return handleDraftError(error);
  }
}

// ==========================================
// POST — Save Checkout Draft
// ==========================================

export async function POST(
  request: NextRequest,
) {

  try {

    validateAuthRequest(request, true);

    const body =
      await readAuthJsonBody(request);

    const parsed =
      saveCheckoutDraftSchema.safeParse(body);

    if (!parsed.success) {

      throw new AuthError(
        "INVALID_INPUT",
      );
    }

    const result =
      await requestCheckoutDraft(
        request,
        parsed.data,
      );

    return authJson(result);

  } catch (error) {

    return handleDraftError(error);
  }
}
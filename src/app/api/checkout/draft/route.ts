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
  CheckoutGatewayError,
  readCheckout,
} from "@/lib/checkout/gateway";

import {
  saveCheckoutDraftSchema,
} from "@/lib/checkout/draft-schemas";

import {
  readGuestDraft,
  prepareGuestDraft,
  setGuestDraftCookie,
  clearGuestDraftCookie,
  assertGuestDraftEnabled,
} from "@/lib/checkout/guest-draft-session";

// ==========================================
// Error Handling
// ==========================================

function handleError(
  error: unknown,
) {
  if (
    error instanceof CheckoutGatewayError
  ) {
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
// GET — Retrieve Guest Draft
// ==========================================

export async function GET(
  request: NextRequest,
) {
  try {
    validateAuthRequest(request);

    assertGuestDraftEnabled();

    await readCheckout(request);

    const result =
      await readGuestDraft(request);

    return authJson(result);

  } catch (error) {
    return handleError(error);
  }
}

// ==========================================
// POST — Save Guest Draft
// ==========================================

export async function POST(
  request: NextRequest,
) {
  try {
    validateAuthRequest(
      request,
      true,
    );

    assertGuestDraftEnabled();

    const body =
      await readAuthJsonBody(request);

    const parsed =
      saveCheckoutDraftSchema.safeParse(
        body,
      );

    if (!parsed.success) {
      throw new AuthError(
        "INVALID_INPUT",
      );
    }

    // Confirm that the browser cart is
    // accepted by WooCommerce.

    await readCheckout(request);

    const saved =
      await prepareGuestDraft(
        request,
        parsed.data,
      );

    const response =
      authJson(saved.result);

    setGuestDraftCookie(
      response,
      saved.encrypted,
    );

    return response;

  } catch (error) {
    return handleError(error);
  }
}

// ==========================================
// DELETE — Clear Guest Draft
// ==========================================

export async function DELETE(
  request: NextRequest,
) {
  try {
    validateAuthRequest(
      request,
      true,
    );

    assertGuestDraftEnabled();

    const response = authJson({
      success: true,
    });

    clearGuestDraftCookie(
      response,
    );

    return response;

  } catch (error) {
    return handleError(error);
  }
}
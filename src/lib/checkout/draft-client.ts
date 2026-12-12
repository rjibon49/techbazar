import "client-only";

import {
  checkoutDraftResponseSchema,
  saveCheckoutDraftSchema,
  type CheckoutDraftResponse,
  type SaveCheckoutDraft,
} from "./draft-schemas";

import {
  CheckoutClientError,
} from "./client";

// ==========================================
// Private Checkout Draft Request
// ==========================================

async function requestDraft(
  expectedOwnerId: number,
  input?: SaveCheckoutDraft,
  signal?: AbortSignal,
): Promise<CheckoutDraftResponse> {

  const timeout =
    AbortSignal.timeout(45000);

  const requestSignal = signal
    ? AbortSignal.any([signal, timeout])
    : timeout;

  const response = await fetch(
    "/api/account/checkout-draft",
    {
      method: input ? "POST" : "GET",

      credentials: "same-origin",

      cache: "no-store",

      redirect: "error",

      headers: {
        Accept: "application/json",

        "X-TechBazar-Auth": "1",

        ...(input
          ? {
              "Content-Type": "application/json",
            }
          : {}),
      },

      ...(input
        ? {
            body: JSON.stringify(
              saveCheckoutDraftSchema.parse(input),
            ),
          }
        : {}),

      signal: requestSignal,
    },
  );

  const payload: unknown =
    await response.json();

  if (!response.ok) {

    const error =
      typeof payload === "object" &&
      payload !== null
        ? payload as Record<string, unknown>
        : {};

    throw new CheckoutClientError(
      typeof error.error === "string"
        ? error.error
        : "Checkout draft request failed.",

      response.status,

      typeof error.code === "string"
        ? error.code
        : "CHECKOUT_DRAFT_FAILED",
    );
  }

  const parsed =
    checkoutDraftResponseSchema.safeParse(
      payload,
    );

  if (
    !parsed.success ||
    parsed.data.ownerId !== expectedOwnerId
  ) {
    throw new CheckoutClientError(
      "Checkout draft ownership could not be verified.",
      409,
      "CHECKOUT_OWNER_MISMATCH",
    );
  }

  return parsed.data;
}

// ==========================================
// Retrieve Existing Draft
// ==========================================

export function getCheckoutDraft(
  ownerId: number,
  signal?: AbortSignal,
) {
  return requestDraft(
    ownerId,
    undefined,
    signal,
  );
}

// ==========================================
// Save Checkout Draft
// ==========================================

export function saveCheckoutDraft(
  ownerId: number,
  input: SaveCheckoutDraft,
) {
  return requestDraft(
    ownerId,
    input,
  );
}
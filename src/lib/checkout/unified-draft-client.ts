import "client-only";

import {
  getCheckoutDraft,
  saveCheckoutDraft,
} from "./draft-client";

import {
  saveCheckoutDraftSchema,

  type CheckoutDraft,
} from "./draft-schemas";

import {
  guestDraftResponseSchema,
} from "./guest-draft-schemas";

import {
  CheckoutClientError,
} from "./client";

// ==========================================
// Unified Draft Response
// ==========================================

export interface UnifiedDraft {
  ownerId: number | null;

  revision: number;

  draft: CheckoutDraft | null;

  updatedAt: string | null;
}

// ==========================================
// Guest Draft Request
// ==========================================

async function requestGuestDraft(
  input?: {
    revision: number;
    draft: CheckoutDraft;
  },

  signal?: AbortSignal,
): Promise<UnifiedDraft> {
  const timeout =
    AbortSignal.timeout(45000);

  const requestSignal = signal
    ? AbortSignal.any([
        signal,
        timeout,
      ])
    : timeout;

  const response = await fetch(
    "/api/checkout/draft",
    {
      method:
        input ? "POST" : "GET",

      credentials:
        "same-origin",

      cache:
        "no-store",

      redirect:
        "error",

      headers: {
        Accept:
          "application/json",

        "X-TechBazar-Auth":
          "1",

        ...(input
          ? {
              "Content-Type":
                "application/json",
            }
          : {}),
      },

      ...(input
        ? {
            body: JSON.stringify(
              saveCheckoutDraftSchema.parse(
                input,
              ),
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
        : "Unable to access checkout draft.",

      response.status,

      typeof error.code === "string"
        ? error.code
        : "CHECKOUT_DRAFT_FAILED",
    );
  }

  return guestDraftResponseSchema.parse(
    payload,
  );
}

// ==========================================
// Load Guest or Customer Draft
// ==========================================

export async function loadUnifiedDraft(
  ownerId: number | null,

  signal?: AbortSignal,
): Promise<UnifiedDraft> {
  if (ownerId === null) {
    return requestGuestDraft(
      undefined,
      signal,
    );
  }

  return getCheckoutDraft(
    ownerId,
    signal,
  );
}

// ==========================================
// Save Guest or Customer Draft
// ==========================================

export async function saveUnifiedDraft(
  ownerId: number | null,

  revision: number,

  draft: CheckoutDraft,
): Promise<UnifiedDraft> {
  const input =
    saveCheckoutDraftSchema.parse({
      revision,

      draft: {
        ...draft,

        shipping_methods: [],

        accept_terms: false,
      },
    });

  if (ownerId === null) {
    return requestGuestDraft(
      input,
    );
  }

  return saveCheckoutDraft(
    ownerId,
    input,
  );
}

// ==========================================
// Clear Guest Draft
// ==========================================

export async function deleteGuestDraft():
  Promise<void> {

  const response = await fetch(
    "/api/checkout/draft",
    {
      method: "DELETE",

      credentials: "same-origin",

      cache: "no-store",

      headers: {
        "X-TechBazar-Auth": "1",
      },

      signal:
        AbortSignal.timeout(15000),
    },
  );

  if (!response.ok) {
    throw new CheckoutClientError(
      "Unable to clear saved checkout information.",
      response.status,
      "CHECKOUT_DRAFT_CLEAR_FAILED",
    );
  }
}
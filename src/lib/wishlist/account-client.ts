import "client-only";

import { z } from "zod";

import {
  accountWishlistActionSchema,
  accountWishlistGatewaySchema,

  type AccountWishlistAction,
  type AccountWishlistGatewayResponse,
} from "./account-schemas";

// ==========================================
// Account Wishlist Client Error
// ==========================================

export class AccountWishlistClientError
  extends Error {

  readonly status: number;

  readonly code: string;

  constructor(
    status: number,

    code: string,
  ) {
    super(
      "The account wishlist operation failed.",
    );

    this.name =
      "AccountWishlistClientError";

    this.status = status;

    this.code = code;
  }
}

const errorSchema =
  z.object({
    code: z.string(),
  });

// ==========================================
// Private Wishlist Transport
// ==========================================

async function requestWishlist(
  method: "GET" | "POST",

  action?: AccountWishlistAction,
): Promise<AccountWishlistGatewayResponse> {
  try {
    const response = await fetch(
      "/api/account/wishlist",

      {
        method,

        credentials:
          "same-origin",

        cache: "no-store",

        redirect: "error",

        headers: {
          Accept:
            "application/json",

          "X-TechBazar-Auth":
            "1",

          ...(method === "POST"
            ? {
                "Content-Type":
                  "application/json",
              }
            : {}),
        },

        ...(method === "POST"
          ? {
              body:
                JSON.stringify(action),
            }
          : {}),

        signal:
          AbortSignal.timeout(
            35000,
          ),
      },
    );

    const payload: unknown =
      await response.json();

    if (!response.ok) {
      const parsed =
        errorSchema.safeParse(
          payload,
        );

      throw new AccountWishlistClientError(
        response.status,

        parsed.success
          ? parsed.data.code
          : "AUTH_UNAVAILABLE",
      );
    }

    const parsed =
      accountWishlistGatewaySchema.safeParse(
        payload,
      );

    if (!parsed.success) {
      throw new AccountWishlistClientError(
        503,

        "INVALID_WISHLIST_RESPONSE",
      );
    }

    return parsed.data;
  } catch (error) {
    if (
      error instanceof
      AccountWishlistClientError
    ) {
      throw error;
    }

    if (
      error instanceof Error &&
      (
        error.name ===
          "TimeoutError" ||

        error.name ===
          "AbortError"
      )
    ) {
      throw new AccountWishlistClientError(
        504,

        "AUTH_TIMEOUT",
      );
    }

    throw new AccountWishlistClientError(
      503,

      "AUTH_UNAVAILABLE",
    );
  }
}

// ==========================================
// Retrieve Customer Wishlist
// ==========================================

export function getAccountWishlist():
  Promise<AccountWishlistGatewayResponse> {
  return requestWishlist(
    "GET",
  );
}

// ==========================================
// Execute Customer Wishlist Action
// ==========================================

export function mutateAccountWishlist(
  input: AccountWishlistAction,
): Promise<AccountWishlistGatewayResponse> {
  const parsed =
    accountWishlistActionSchema.safeParse(
      input,
    );

  if (!parsed.success) {
    throw new AccountWishlistClientError(
      400,

      "INVALID_INPUT",
    );
  }

  return requestWishlist(
    "POST",

    parsed.data,
  );
}
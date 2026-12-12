import type {
  NextRequest,
} from "next/server";

import { env } from "@/config/env";
import { requireCustomerCartOwner } from "@/lib/cart/account-owner";

import {
  AuthError,
} from "@/lib/auth/errors";

import {
  authJson,
  handleAuthError,
} from "@/lib/auth/response";

import {
  validateAuthRequest,
  readAuthJsonBody,
} from "@/lib/auth/request";

import {
  accountCartActionSchema,
  readAccountCart,
  executeAccountCartAction,
} from "@/lib/cart/account-gateway";

import {
  WooCommerceError,
} from "@/lib/woocommerce/errors";

// ==========================================
// Staging Gateway Availability
// ==========================================

function gatewayAvailable(): boolean {
  return (
    process.env.NODE_ENV === "development" &&

    env.APP_ENV === "development" &&

    process.env
      .TECHBAZAR_CART_MIGRATION_ENABLED ===
      "true"
  );
}

// ==========================================
// Safe Account Cart Error Handling
// ==========================================

function handleGatewayError(
  error: unknown,
) {
  if (error instanceof WooCommerceError) {
    if (
      error.status === 504
    ) {
      return authJson(
        {
          error:
            "The shopping cart request timed out.",

          code: "CART_TIMEOUT",
        },

        504,
      );
    }

    if (
      [400, 404, 409, 422, 429]
        .includes(error.status)
    ) {
      return authJson(
        {
          error:
            "The cart could not be validated. Please review your cart.",

          code:
            "CART_RECONCILIATION_REQUIRED",
        },

        error.status,
      );
    }
  }

  return handleAuthError(error);
}

// Bind the response to the authenticated account and session.
async function verifiedOwner(request: NextRequest) {
  return requireCustomerCartOwner(request);
}

async function confirmOwner(
  request: NextRequest,
  initial: Awaited<ReturnType<typeof verifiedOwner>>,
) {
  const current = await verifiedOwner(request);
  if (current.customer.id !== initial.customer.id ||
      current.authToken !== initial.authToken) {
    throw new AuthError("SESSION_EXPIRED");
  }
}

// ==========================================
// GET — Retrieve Customer Account Cart
// ==========================================

export async function GET(
  request: NextRequest,
) {
  if (!gatewayAvailable()) {
    return authJson(
      { error: "Not found" },

      404,
    );
  }

  try {
    validateAuthRequest(request);

    const owner = await verifiedOwner(request);

    const result =
      await readAccountCart(
        request,
      );

    await confirmOwner(request, owner);
    return authJson({ ...result, ownerId: owner.customer.id });
  } catch (error) {
    return handleGatewayError(error);
  }
}

// ==========================================
// POST — Account Cart Operations
// ==========================================

export async function POST(
  request: NextRequest,
) {
  if (!gatewayAvailable()) {
    return authJson(
      { error: "Not found" },

      404,
    );
  }

  try {
    validateAuthRequest(
      request,

      true,
    );

    const body =
      await readAuthJsonBody(
        request,
      );

    const parsed =
      accountCartActionSchema.safeParse(
        body,
      );

    if (!parsed.success) {
      throw new AuthError(
        "INVALID_INPUT",
      );
    }

    const owner = await verifiedOwner(request);

    const result =
      await executeAccountCartAction(
        request,

        parsed.data,
      );

    await confirmOwner(request, owner);
    return authJson({ ...result, ownerId: owner.customer.id });
  } catch (error) {
    return handleGatewayError(error);
  }
}
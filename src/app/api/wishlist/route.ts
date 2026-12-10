import type {
  NextRequest,
} from "next/server";

import { env } from "@/config/env";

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
  accountWishlistActionSchema,
} from "@/lib/wishlist/account-schemas";

import {
  readAccountWishlist,
  executeAccountWishlistAction,
} from "@/lib/wishlist/account-gateway";

// ==========================================
// Staging Availability
// ==========================================

function gatewayAvailable(): boolean {
  return (
    process.env.NODE_ENV ===
      "development" &&

    env.APP_ENV ===
      "development" &&

    process.env
      .TECHBAZAR_ACCOUNT_WISHLIST_ENABLED ===
      "true"
  );
}

// ==========================================
// GET — Retrieve Account Wishlist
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
    validateAuthRequest(
      request,
    );

    const wishlist =
      await readAccountWishlist(
        request,
      );

    return authJson(
      wishlist,
    );
  } catch (error) {
    return handleAuthError(
      error,
    );
  }
}

// ==========================================
// POST — Account Wishlist Mutation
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
      accountWishlistActionSchema.safeParse(
        body,
      );

    if (!parsed.success) {
      throw new AuthError(
        "INVALID_INPUT",
      );
    }

    const wishlist =
      await executeAccountWishlistAction(
        request,

        parsed.data,
      );

    return authJson(
      wishlist,
    );
  } catch (error) {
    return handleAuthError(
      error,
    );
  }
}
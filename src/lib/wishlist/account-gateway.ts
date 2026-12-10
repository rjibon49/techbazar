import "server-only";

import type {
  NextRequest,
} from "next/server";

import {
  AuthError,
} from "@/lib/auth/errors";

import {
  requireCustomerCartOwner,
} from "@/lib/cart/account-owner";

import {
  createAccountScope,
  assertAccountScope,
} from "@/lib/auth/account-scope";

import {
  getWordPressAccountWishlist,
  saveWordPressAccountWishlist,
} from "@/lib/auth/wordpress";

import {
  MAX_WISHLIST_ITEMS,
} from "./schemas";

import type {
  AccountWishlistAction,
  AccountWishlistResponse,
  AccountWishlistGatewayResponse,
} from "./account-schemas";

// ==========================================
// Wishlist Feature Gate
// ==========================================

function assertWishlistEnabled(): void {
  if (
    process.env
      .TECHBAZAR_ACCOUNT_WISHLIST_ENABLED !==
    "true"
  ) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }
}

// ==========================================
// Create Public Wishlist Response
// ==========================================

function createResponse(
  wishlist: AccountWishlistResponse,

  token: string,

  ownerId: number,
): AccountWishlistGatewayResponse {
  return {
    ...wishlist,

    ownerId,

    scope: createAccountScope(
      "wishlist",

      token,

      wishlist.revision,
    ),
  };
}

// ==========================================
// Read Customer Wishlist
// ==========================================

export async function readAccountWishlist(
  request: NextRequest,
): Promise<AccountWishlistGatewayResponse> {
  assertWishlistEnabled();

  const owner =
    await requireCustomerCartOwner(
      request,
    );

  const wishlist =
    await getWordPressAccountWishlist(
      owner.authToken,
    );

  return createResponse(
    wishlist,

    owner.authToken,

    owner.customer.id,
  );
}

// ==========================================
// Execute Wishlist Operation
// ==========================================

export async function executeAccountWishlistAction(
  request: NextRequest,

  action: AccountWishlistAction,
): Promise<AccountWishlistGatewayResponse> {
  assertWishlistEnabled();

  const owner =
    await requireCustomerCartOwner(
      request,
    );

  const current =
    await getWordPressAccountWishlist(
      owner.authToken,
    );

  assertAccountScope(
    "wishlist",

    action.scope,

    owner.authToken,

    current.revision,
  );

  const existingIds =
    current.items.map(
      (item) => item.id,
    );

  const ids =
    new Set(existingIds);

  // ========================================
  // Apply Individual Operation
  // ========================================

  switch (action.action) {
    case "add": {
      ids.add(
        action.productId,
      );

      break;
    }

    case "remove": {
      ids.delete(
        action.productId,
      );

      break;
    }

    case "clear": {
      ids.clear();

      break;
    }

    case "merge": {
      for (
        const productId of
        action.productIds
      ) {
        ids.add(productId);
      }

      break;
    }
  }

  if (
    ids.size >
    MAX_WISHLIST_ITEMS
  ) {
    throw new AuthError(
      "ACCOUNT_WISHLIST_LIMIT_EXCEEDED",
    );
  }

  // ========================================
  // Avoid Unnecessary Database Writes
  // ========================================

  const unchanged =
    ids.size === existingIds.length &&
    existingIds.every(
      (id) => ids.has(id),
    );

  if (unchanged) {
    return createResponse(
      current,

      owner.authToken,

      owner.customer.id,
    );
  }

  // ========================================
  // Persist With Revision Protection
  // ========================================

  const saved =
    await saveWordPressAccountWishlist(
      owner.authToken,

      {
        revision:
          current.revision,

        productIds:
          [...ids],
      },
    );

  return createResponse(
    saved,

    owner.authToken,

    owner.customer.id,
  );
}
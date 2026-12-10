import "client-only";

import {
  useAuthStore,
} from "@/stores/auth-store";

import {
  useWishlistStore,
  type WishlistOperationResult,
} from "@/stores/wishlist-store";

import {
  useAccountWishlistStore,
} from "@/stores/account-wishlist-store";

import {
  wishlistProductInputSchema,
  wishlistProductIdSchema,
  type WishlistProductInput,
} from "./schemas";

// ==========================================
// Wishlist Error Result
// ==========================================

function failure(
  code: string,
  message: string,
): WishlistOperationResult {
  return {
    success: false,
    code,
    message,
  };
}

// ==========================================
// Resolve Current Wishlist Context
// ==========================================

function resolveContext():
  "guest" | "customer" | "unavailable" {

  const auth =
    useAuthStore.getState();

  if (
    !auth.initialized ||
    auth.activeOperation !== null
  ) {
    return "unavailable";
  }

  if (
    auth.status === "authenticated" &&
    auth.customer !== null
  ) {
    return "customer";
  }

  if (auth.status === "guest") {
    return "guest";
  }

  return "unavailable";
}

// ==========================================
// Resolve Account Error Message
// ==========================================

function accountFailure(
  code: string,
): WishlistOperationResult {
  switch (code) {
    case "AUTH_BUSY":
      return failure(
        code,
        "Another wishlist operation is in progress.",
      );

    case "AUTH_REQUIRED":
    case "SESSION_EXPIRED":
      return failure(
        code,
        "Please sign in again.",
      );

    case "ACCOUNT_DATA_CONFLICT":
      return failure(
        code,
        "Your wishlist has changed. Refresh and try again.",
      );

    case "ACCOUNT_WISHLIST_LIMIT_EXCEEDED":
      return failure(
        code,
        "Your wishlist can contain up to 100 products.",
      );

    default:
      return failure(
        code,
        "Your account wishlist is temporarily unavailable.",
      );
  }
}

// ==========================================
// Prepare Account Wishlist
// ==========================================

async function prepareAccountWishlist() {
  const auth =
    useAuthStore.getState();

  const customerId =
    auth.customer?.id;

  if (
    resolveContext() !== "customer" ||
    customerId === undefined
  ) {
    return false;
  }

  const result =
    await useAccountWishlistStore
      .getState()
      .initialize();

  const current =
    useAccountWishlistStore.getState();

  return (
    result.success &&
    resolveContext() === "customer" &&
    useAuthStore.getState().customer?.id ===
      customerId &&
    current.ownerId === customerId &&
    current.wishlist !== null &&
    current.status === "ready" &&
    !current.busy
  );
}

// ==========================================
// Account-Aware Toggle
// ==========================================

export async function toggleStorefrontWishlist(
  input: WishlistProductInput,
): Promise<WishlistOperationResult> {
  const parsed =
    wishlistProductInputSchema.safeParse(
      input,
    );

  if (!parsed.success) {
    return failure(
      "WISHLIST_INVALID_PRODUCT",
      "Invalid wishlist product.",
    );
  }

  const context =
    resolveContext();

  if (context === "guest") {
    return useWishlistStore
      .getState()
      .toggleItem(parsed.data);
  }

  if (
    context !== "customer" ||
    !(await prepareAccountWishlist())
  ) {
    return accountFailure(
      "AUTH_UNAVAILABLE",
    );
  }

  const store =
    useAccountWishlistStore.getState();

  const exists =
    store.wishlist?.items.some(
      (item) =>
        item.id === parsed.data.id,
    ) ?? false;

  const result =
    await store.execute({
      action: exists
        ? "remove"
        : "add",

      productId: parsed.data.id,
    });

  if (!result.success) {
    return accountFailure(
      result.code,
    );
  }

  return {
    success: true,

    action: exists
      ? "removed"
      : "added",
  };
}

// ==========================================
// Account-Aware Remove
// ==========================================

export async function removeStorefrontWishlistItem(
  productId: number,
): Promise<WishlistOperationResult> {
  const parsed =
    wishlistProductIdSchema.safeParse(
      productId,
    );

  if (!parsed.success) {
    return failure(
      "WISHLIST_INVALID_PRODUCT_ID",
      "Invalid product identifier.",
    );
  }

  const context =
    resolveContext();

  if (context === "guest") {
    return useWishlistStore
      .getState()
      .removeItem(parsed.data);
  }

  if (
    context !== "customer" ||
    !(await prepareAccountWishlist())
  ) {
    return accountFailure(
      "AUTH_UNAVAILABLE",
    );
  }

  const store =
    useAccountWishlistStore.getState();

  const exists =
    store.wishlist?.items.some(
      (item) => item.id === parsed.data,
    ) ?? false;

  if (!exists) {
    return {
      success: true,
      action: "unchanged",
    };
  }

  const result =
    await store.execute({
      action: "remove",

      productId: parsed.data,
    });

  if (!result.success) {
    return accountFailure(result.code);
  }

  return {
    success: true,
    action: "removed",
  };
}

// ==========================================
// Account-Aware Clear
// ==========================================

export async function clearStorefrontWishlist():
  Promise<WishlistOperationResult> {

  const context =
    resolveContext();

  if (context === "guest") {
    return useWishlistStore
      .getState()
      .clearWishlist();
  }

  if (
    context !== "customer" ||
    !(await prepareAccountWishlist())
  ) {
    return accountFailure(
      "AUTH_UNAVAILABLE",
    );
  }

  const result =
    await useAccountWishlistStore
      .getState()
      .execute({
        action: "clear",
      });

  if (!result.success) {
    return accountFailure(result.code);
  }

  return {
    success: true,
    action: "cleared",
  };
}
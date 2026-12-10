"use client";

import {
  useAuthStore,
} from "@/stores/auth-store";

import {
  useWishlistStore,
  selectWishlistCount,
} from "@/stores/wishlist-store";

import {
  useAccountWishlistStore,
} from "@/stores/account-wishlist-store";

// ==========================================
// Account-Aware Wishlist Count
// ==========================================

export function useStorefrontWishlistCount():
  number {

  const authStatus =
    useAuthStore(
      (state) => state.status,
    );

  const initialized =
    useAuthStore(
      (state) => state.initialized,
    );

  const activeOperation =
    useAuthStore(
      (state) => state.activeOperation,
    );

  const customerId =
    useAuthStore(
      (state) => state.customer?.id,
    );

  const guestCount =
    useWishlistStore(
      selectWishlistCount,
    );

  const ownerId =
    useAccountWishlistStore(
      (state) => state.ownerId,
    );

  const accountCount =
    useAccountWishlistStore(
      (state) =>
        state.wishlist?.items.length ?? 0,
    );

  const accountReady =
    useAccountWishlistStore(
      (state) => state.status === "ready",
    );

  if (
    !initialized ||
    activeOperation !== null
  ) {
    return 0;
  }

  if (authStatus === "guest") {
    return guestCount;
  }

  if (
    authStatus === "authenticated" &&
    accountReady &&
    ownerId === customerId
  ) {
    return accountCount;
  }

  return 0;
}

// ==========================================
// Account-Aware Wishlist Membership
// ==========================================

export function useStorefrontWishlistHasItem(
  productId: number,
): boolean {
  const authStatus =
    useAuthStore(
      (state) => state.status,
    );

  const initialized =
    useAuthStore(
      (state) => state.initialized,
    );

  const activeOperation =
    useAuthStore(
      (state) => state.activeOperation,
    );

  const customerId =
    useAuthStore(
      (state) => state.customer?.id,
    );

  const guestHasItem =
    useWishlistStore(
      (state) =>
        state.items.some(
          (item) => item.id === productId,
        ),
    );

  const ownerId =
    useAccountWishlistStore(
      (state) => state.ownerId,
    );

  const accountHasItem =
    useAccountWishlistStore(
      (state) =>
        state.wishlist?.items.some(
          (item) => item.id === productId,
        ) ?? false,
    );

  const accountReady =
    useAccountWishlistStore(
      (state) => state.status === "ready",
    );

  if (
    !initialized ||
    activeOperation !== null
  ) {
    return false;
  }

  if (authStatus === "guest") {
    return guestHasItem;
  }

  if (
    authStatus === "authenticated" &&
    accountReady &&
    ownerId === customerId
  ) {
    return accountHasItem;
  }

  return false;
}

// ==========================================
// Wishlist Availability
// ==========================================

export function useStorefrontWishlistBusy():
  boolean {

  const authStatus =
    useAuthStore(
      (state) => state.status,
    );

  const initialized =
    useAuthStore(
      (state) => state.initialized,
    );

  const authBusy =
    useAuthStore(
      (state) => state.activeOperation !== null,
    );

  const customerId =
    useAuthStore(
      (state) => state.customer?.id,
    );

  const accountOwner =
    useAccountWishlistStore(
      (state) => state.ownerId,
    );

  const accountBusy =
    useAccountWishlistStore(
      (state) => state.busy,
    );

  const accountReady =
    useAccountWishlistStore(
      (state) => state.status === "ready",
    );

  if (
    !initialized ||
    authBusy ||
    authStatus === "loading" ||
    authStatus === "idle" ||
    authStatus === "error"
  ) {
    return true;
  }

  if (authStatus === "authenticated") {
    return (
      accountBusy ||
      !accountReady ||
      accountOwner !== customerId
    );
  }

  return false;
}
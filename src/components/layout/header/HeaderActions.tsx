"use client";

import {
  UserRound,
  Heart,
  ShoppingCart,
} from "lucide-react";

import HeaderActionButton from
  "@/components/layout/actions/HeaderActionButton";

import {
  useCartStore,
  selectCartCount,
} from "@/stores/cart-store";

import {
  useWishlistStore,
  selectWishlistCount,
} from "@/stores/wishlist-store";

import {
  ACCOUNT_WISHLIST_UI_ENABLED,
} from "@/lib/wishlist/account-config";

import {
  useStorefrontWishlistCount,
} from "@/lib/wishlist/account-hooks";

// ==========================================
// Header Actions Props
// ==========================================

interface HeaderActionsProps {
  variant?: "desktop" | "mobile";
}

// ==========================================
// Header Actions
// ==========================================

export default function HeaderActions({
  variant = "desktop",
}: HeaderActionsProps) {
  const mobile =
    variant === "mobile";

  const cartCount =
    useCartStore(
      selectCartCount,
    );

  const guestWishlistCount =
    useWishlistStore(
      selectWishlistCount,
    );

  const accountAwareWishlistCount =
    useStorefrontWishlistCount();

  const wishlistCount =
    ACCOUNT_WISHLIST_UI_ENABLED

      ? accountAwareWishlistCount

      : guestWishlistCount;

  return (
    <div
      className={
        mobile

          ? "flex shrink-0 items-center gap-1"

          : "flex shrink-0 items-center gap-5"
      }
    >
      <HeaderActionButton
        drawer="account"

        label="Account"

        icon={UserRound}

        showLabel={!mobile}
      />

      <HeaderActionButton
        drawer="wishlist"

        label="Wishlist"

        icon={Heart}

        count={wishlistCount}

        showLabel={!mobile}
      />

      <HeaderActionButton
        drawer="cart"

        label="Cart"

        icon={ShoppingCart}

        count={cartCount}

        showLabel={!mobile}
      />
    </div>
  );
}
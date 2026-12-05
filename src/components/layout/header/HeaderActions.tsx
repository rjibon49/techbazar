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

  // ========================================
  // Shopping Cart Count
  // ========================================

  const cartCount =
    useCartStore(selectCartCount);

  // ========================================
  // Wishlist Count
  // ========================================

  const wishlistCount =
    useWishlistStore(
      selectWishlistCount,
    );

  return (
    <div
      className={
        mobile
          ? "flex shrink-0 items-center gap-1"
          : "flex shrink-0 items-center gap-5"
      }
    >
      {/* Customer Account */}

      <HeaderActionButton
        drawer="account"

        label="Account"

        icon={UserRound}

        showLabel={!mobile}
      />

      {/* Wishlist */}

      <HeaderActionButton
        drawer="wishlist"

        label="Wishlist"

        icon={Heart}

        count={wishlistCount}

        showLabel={!mobile}
      />

      {/* Shopping Cart */}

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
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
  // Live Shopping Cart Count
  // ========================================

  const cartCount =
    useCartStore(selectCartCount);

  // ========================================
  // Header Action Rendering
  // ========================================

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

      {!mobile && (

        <HeaderActionButton
          drawer="wishlist"

          label="Wishlist"

          icon={Heart}
        />

      )}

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
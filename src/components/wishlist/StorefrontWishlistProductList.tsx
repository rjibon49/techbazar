"use client";

import {
  Loader2,
  AlertCircle,
} from "lucide-react";

import WishlistProductList from
  "./WishlistProductList";

import AccountWishlistProductList from
  "./AccountWishlistProductList";

import {
  ACCOUNT_WISHLIST_UI_ENABLED,
} from "@/lib/wishlist/account-config";

import {
  useAuthStore,
} from "@/stores/auth-store";

// ==========================================
// Component Props
// ==========================================

interface StorefrontWishlistProductListProps {
  variant?: "page" | "drawer";

  onNavigate?: () => void;
}

// ==========================================
// Account-Aware Wishlist Renderer
// ==========================================

export default function
StorefrontWishlistProductList({
  variant = "page",

  onNavigate,
}: StorefrontWishlistProductListProps) {
  const status =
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

  if (
    !ACCOUNT_WISHLIST_UI_ENABLED
  ) {
    return (
      <WishlistProductList
        variant={variant}

        onNavigate={onNavigate}
      />
    );
  }

  if (status === "error") {
    return (
      <div
        role="alert"

        className="space-y-3 rounded-md border border-border p-4"
      >
        <p className="flex items-center gap-2 text-sm text-red-600">
          <AlertCircle size={18} />

          Unable to verify your account session.
        </p>

        <button
          type="button"

          onClick={() =>
            window.location.reload()
          }

          className="rounded-md border border-border px-4 py-2 text-sm font-semibold"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (
    !initialized ||

    activeOperation !== null ||

    status === "loading" ||

    status === "idle"
  ) {
    return (
      <div
        role="status"

        className="flex min-h-40 items-center justify-center gap-2 text-sm text-muted"
      >
        <Loader2
          size={20}

          className="animate-spin"
        />

        Loading wishlist...
      </div>
    );
  }

  if (
    status === "authenticated" &&

    customerId !== undefined
  ) {
    return (
      <AccountWishlistProductList
        key={customerId}

        onNavigate={onNavigate}
      />
    );
  }

  if (status === "guest") {
    return (
      <WishlistProductList
        variant={variant}

        onNavigate={onNavigate}
      />
    );
  }

  return null;
}
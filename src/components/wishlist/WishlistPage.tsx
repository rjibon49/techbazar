"use client";

import Link from "next/link";

import {
  Heart,
  ArrowLeft,
} from "lucide-react";

import StorefrontWishlistProductList from
  "./StorefrontWishlistProductList";

import {
  useWishlistStore,
  selectWishlistCount,
  selectWishlistHydrated,
} from "@/stores/wishlist-store";

import {
  useAuthStore,
} from "@/stores/auth-store";

import {
  ACCOUNT_WISHLIST_UI_ENABLED,
} from "@/lib/wishlist/account-config";

import {
  useStorefrontWishlistCount,
} from "@/lib/wishlist/account-hooks";

// ==========================================
// Wishlist Page
// ==========================================

export default function WishlistPage() {
  const guestCount =
    useWishlistStore(
      selectWishlistCount,
    );

  const hydrated =
    useWishlistStore(
      selectWishlistHydrated,
    );

  const accountCount =
    useStorefrontWishlistCount();

  const authStatus =
    useAuthStore(
      (state) => state.status,
    );

  const count =
    ACCOUNT_WISHLIST_UI_ENABLED

      ? accountCount

      : guestCount;

  const authenticated =
    ACCOUNT_WISHLIST_UI_ENABLED &&

    authStatus === "authenticated";

  return (
    <section
      aria-labelledby="wishlist-page-heading"

      className="pt-3 md:pt-5"
    >

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 md:mb-8">

        <div>
          <h1
            id="wishlist-page-heading"

            className="flex items-center gap-3 text-2xl font-bold tracking-tight md:text-3xl"
          >
            <Heart
              size={28}

              className="text-red-600"

              aria-hidden="true"
            />

            My Wishlist

          </h1>

          <p className="mt-2 text-sm text-muted">

            {hydrated

              ? `${count} saved ${
                  count === 1
                    ? "product"
                    : "products"
                }`

              : "Save your favorite products."}

          </p>

        </div>

        <Link
          href="/shop"

          className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-semibold hover:text-primary"
        >
          <ArrowLeft
            size={17}

            aria-hidden="true"
          />

          Continue Shopping
        </Link>

      </div>

      <StorefrontWishlistProductList
        variant="page"
      />

      {!authenticated && (
        <p className="mt-6 text-xs leading-5 text-muted">
          Your browser wishlist is saved on this device.
          Product prices and availability may change.
        </p>
      )}

    </section>
  );
}
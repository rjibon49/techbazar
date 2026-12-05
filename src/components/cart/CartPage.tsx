"use client";

import { useEffect } from "react";

import Link from "next/link";

import {
  ShoppingBag,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";

import Button, {
  buttonVariants,
} from "@/components/ui/Button";

import EmptyState from
  "@/components/shared/EmptyState";

import CartPageItem from
  "./CartPageItem";

import CartSummary from
  "./CartSummary";

import {
  useCartStore,
  selectCartItems,
  selectCartCount,
  selectCartIsBusy,
} from "@/stores/cart-store";

import CartCrossSells from "./CartCrossSells";

// ==========================================
// Cart Page
// ==========================================

export default function CartPage() {
  // ========================================
  // Cart Store State
  // ========================================

  const cart =
    useCartStore(
      (state) => state.cart,
    );

  const items =
    useCartStore(selectCartItems);

  const itemCount =
    useCartStore(selectCartCount);

  const busy =
    useCartStore(selectCartIsBusy);

  const status =
    useCartStore(
      (state) => state.status,
    );

  const error =
    useCartStore(
      (state) => state.error,
    );

  const initialize =
    useCartStore(
      (state) => state.initialize,
    );

  const refresh =
    useCartStore(
      (state) => state.refresh,
    );

  const clearError =
    useCartStore(
      (state) => state.clearError,
    );

  // ========================================
  // Initialize Cart Page
  // ========================================

  useEffect(() => {
    void initialize(true);
  }, [initialize]);

  // ========================================
  // Cart Page States
  // ========================================

  const initialLoading =
    cart === null &&
    (
      status === "idle" ||
      status === "loading"
    );

  const initialError =
    cart === null &&
    status === "error";

  const hasItems =
    items.length > 0;

  const empty =
    cart !== null &&
    !hasItems &&
    status === "ready";

  const hasCartWarnings =
    Boolean(cart?.errors.length);

  // ========================================
  // Manual Refresh
  // ========================================

  async function handleRefresh() {
    if (busy) {
      return;
    }

    await refresh();
  }

  // ========================================
  // Cart Page Rendering
  // ========================================

  return (
    <section
      aria-labelledby="shopping-cart-heading"

      className="pt-3 md:pt-5"
    >

      {/* Page Heading */}

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 md:mb-8">

        <div>

          <h1
            id="shopping-cart-heading"

            className="text-2xl font-bold tracking-tight text-foreground md:text-3xl"
          >

            Shopping Cart

          </h1>

          <p
            aria-live="polite"

            className="mt-2 text-sm text-muted"
          >

            {cart
              ? `${itemCount} ${
                  itemCount === 1
                    ? "item"
                    : "items"
                } in your shopping cart`
              : "Review and manage your selected products."}

          </p>

        </div>

        <Link
          href="/shop"

          className={buttonVariants({
            variant: "outline",
            size: "md",
          })}
        >

          <ArrowLeft
            size={17}
            aria-hidden="true"
          />

          Continue Shopping

        </Link>

      </div>

      {/* Initial Loading */}

      {initialLoading && (

        <div
          role="status"

          className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-lg border border-border bg-surface"
        >

          <Loader2
            size={36}

            className="animate-spin text-primary"

            aria-hidden="true"
          />

          <p className="text-sm text-muted">

            Loading your shopping cart...

          </p>

        </div>

      )}

      {/* Initial Error */}

      {initialError && (

        <div
          role="alert"

          className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-lg border border-border bg-surface px-5 text-center"
        >

          <AlertCircle
            size={38}

            className="text-danger"

            aria-hidden="true"
          />

          <h2 className="text-lg font-semibold">

            Unable to load your cart

          </h2>

          <p className="max-w-md text-sm text-muted">

            {error ||
              "Please try again."}

          </p>

          <Button
            variant="outline"

            loading={busy}

            onClick={handleRefresh}
          >

            <RefreshCw
              size={16}
              aria-hidden="true"
            />

            Try Again

          </Button>

        </div>

      )}

      {/* Existing Cart Operation Error */}

      {!initialError && error && (

        <div
          role="alert"

          className="mb-5 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >

          <div className="flex items-start gap-3">

            <AlertCircle
              size={20}

              className="mt-0.5 shrink-0"

              aria-hidden="true"
            />

            <div className="min-w-0 flex-1">

              <p>
                {error}
              </p>

              <button
                type="button"

                onClick={handleRefresh}

                disabled={busy}

                className="mt-2 text-xs font-semibold underline disabled:opacity-50"
              >

                Refresh cart

              </button>

            </div>

            <button
              type="button"

              onClick={clearError}

              aria-label="Dismiss cart error"

              className="shrink-0"
            >

              <X
                size={18}
                aria-hidden="true"
              />

            </button>

          </div>

        </div>

      )}

      {/* WooCommerce Cart Warnings */}

      {hasCartWarnings && (

        <div
          role="status"

          className="mb-5 flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >

          <AlertCircle
            size={20}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />

          <p>

            Some product availability or purchase
            conditions may have changed.
            Please review your shopping cart.

          </p>

        </div>

      )}

      {/* Empty Cart */}

      {empty && (

        <EmptyState
          title="Your cart is empty"

          description="Explore our products and add your favorite electronics, tools and accessories to your shopping cart."

          icon={
            <ShoppingBag
              size={34}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          }

          actionText="Return to Shop"

          actionUrl="/shop"

          className="min-h-80"
        />

      )}

      {/* Existing Empty Cart During Refresh */}

      {cart !== null &&
        !hasItems &&
        status === "loading" && (

          <div
            role="status"

            className="flex min-h-40 items-center justify-center gap-3 rounded-lg border border-border bg-surface"
          >

            <Loader2
              size={22}
              className="animate-spin text-primary"
              aria-hidden="true"
            />

            <span className="text-sm text-muted">

              Refreshing your cart...

            </span>

          </div>

      )}

      {/* Populated Shopping Cart */}

      {cart && hasItems && (

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">

          {/* Cart Products */}

          <div
            aria-busy={busy}

            className="min-w-0 overflow-hidden rounded-lg border border-border bg-surface"
          >

            {/* Desktop Column Headings */}

            <div className="hidden grid-cols-[minmax(0,1fr)_110px_116px_110px_36px] items-center gap-4 border-b border-border bg-slate-50 p-4 text-sm font-semibold lg:grid">

              <span>
                Product
              </span>

              <span>
                Price
              </span>

              <span>
                Quantity
              </span>

              <span>
                Total
              </span>

              <span className="sr-only">
                Remove
              </span>

            </div>

            {/* Mobile Header */}

            <div className="flex items-center justify-between border-b border-border bg-slate-50 px-4 py-3 lg:hidden">

              <h2 className="text-sm font-semibold">

                Cart Products

              </h2>

              <span className="text-xs text-muted">

                {items.length}{" "}

                {items.length === 1
                  ? "product"
                  : "products"}

              </span>

            </div>

            {/* Product List */}

            {items.map((item) => (

              <CartPageItem
                key={item.key}
                item={item}
              />

            ))}

            {/* Cart Actions */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4">

              <Link
                href="/shop"

                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >

                <ArrowLeft
                  size={16}
                  aria-hidden="true"
                />

                Continue Shopping

              </Link>

              <Button
                variant="outline"

                size="sm"

                loading={status === "loading"}

                disabled={busy}

                onClick={handleRefresh}
              >

                <RefreshCw
                  size={15}
                  aria-hidden="true"
                />

                Refresh Cart

              </Button>

            </div>

          </div>

          {/* Order Summary */}

          <div className="min-w-0">

            <CartSummary
              cart={cart}
            />

          </div>

        </div>

      )}

      {/* Phase 10.6 — Cart Cross-sells */}

      <CartCrossSells />

    </section>
  );
}
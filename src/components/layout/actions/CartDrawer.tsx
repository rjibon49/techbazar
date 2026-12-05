"use client";

import {
  useEffect,
} from "react";

import Link from "next/link";

import {
  ShoppingBag,
  Loader2,
  AlertCircle,
  RefreshCw,
  X,
} from "lucide-react";

import Drawer from
  "@/components/ui/Drawer";

import Button, {
  buttonVariants,
} from "@/components/ui/Button";

import EmptyState from
  "@/components/shared/EmptyState";

import CartDrawerItem from
  "@/components/cart/CartDrawerItem";

import {
  formatCartAmount,
} from "@/lib/cart/format";

import {
  useUIStore,
} from "@/stores/ui-store";

import {
  useCartStore,
  selectCartCount,
  selectCartItems,
  selectCartTotals,
  selectCartIsBusy,
} from "@/stores/cart-store";

// ==========================================
// Shopping Cart Drawer
// ==========================================

export default function CartDrawer() {
  // ========================================
  // Drawer State
  // ========================================

  const open =
    useUIStore(
      (state) =>
        state.activeDrawer === "cart",
    );

  const openDrawer =
    useUIStore(
      (state) => state.openDrawer,
    );

  const closeDrawer =
    useUIStore(
      (state) => state.closeDrawer,
    );

  // ========================================
  // Cart State
  // ========================================

  const items =
    useCartStore(selectCartItems);

  const itemCount =
    useCartStore(selectCartCount);

  const totals =
    useCartStore(selectCartTotals);

  const busy =
    useCartStore(selectCartIsBusy);

  const cart =
    useCartStore(
      (state) => state.cart,
    );

  const status =
    useCartStore(
      (state) => state.status,
    );

  const error =
    useCartStore(
      (state) => state.error,
    );

  const initialized =
    useCartStore(
      (state) => state.initialized,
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
  // Initialize Cart Session
  // ========================================

  useEffect(() => {
    void initialize();
  }, [initialize]);

  // ========================================
  // Refresh Cart When Drawer Opens
  // ========================================

  useEffect(() => {
    if (!open) {
      return;
    }

    void initialize(true);
  }, [
    open,
    initialize,
  ]);

  // ========================================
  // Derived Cart States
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
    initialized &&
    !hasItems &&
    !initialLoading &&
    !initialError;

  const hasCartWarnings =
    Boolean(cart?.errors.length);

  // ========================================
  // Drawer Title
  // ========================================

  const title =
    itemCount > 0
      ? `Shopping Cart (${itemCount})`
      : "Shopping Cart";

  // ========================================
  // Cart Totals
  // ========================================

  const subtotal =
    totals
      ? formatCartAmount(
          totals.total_items,
          totals,
        )
      : null;

  const discount =
    totals
      ? formatCartAmount(
          totals.total_discount,
          totals,
        )
      : null;

  const totalPrice =
    totals
      ? formatCartAmount(
          totals.total_price,
          totals,
        )
      : null;

  const hasDiscount =
    Boolean(
      totals &&
      Number(totals.total_discount) > 0,
    );

  // ========================================
  // Refresh Cart
  // ========================================

  async function handleRefresh() {
    if (busy) {
      return;
    }

    await refresh();
  }

  // ========================================
  // Drawer Rendering
  // ========================================

  return (
    <Drawer
      open={open}

      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          openDrawer("cart");
        } else {
          closeDrawer("cart");
        }
      }}

      title={title}

      description="Review and manage your shopping cart."

      side="right"

      size="md"

      footer={

        <div className="space-y-3">

          {/* Cart Summary */}

          {hasItems && totals && (

            <div className="space-y-2">

              <div className="flex items-center justify-between gap-3 text-sm">

                <span className="text-muted">

                  Items subtotal

                </span>

                <strong>

                  {subtotal}

                </strong>

              </div>

              {hasDiscount && (

                <div className="flex items-center justify-between gap-3 text-sm">

                  <span className="text-muted">

                    Discount

                  </span>

                  <strong className="text-success">

                    -{discount}

                  </strong>

                </div>

              )}

              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">

                <span className="text-sm font-semibold">

                  Cart total

                </span>

                <strong className="text-xl font-semibold text-primary">

                  {totalPrice}

                </strong>

              </div>

              <p className="text-xs leading-5 text-muted">

                {cart?.needs_shipping &&
                !cart.has_calculated_shipping

                  ? "Shipping has not been calculated yet."

                  : "Final charges will be confirmed at checkout."}

              </p>

            </div>

          )}

          {/* View Shopping Cart */}

          {hasItems && (

            <Link
              href="/cart"

              onClick={() =>
                closeDrawer("cart")
              }

              className={buttonVariants({
                variant: "primary",
                size: "lg",
                fullWidth: true,
              })}
            >

              View Shopping Cart

            </Link>

          )}

          {/* Continue Shopping */}

          <Button
            fullWidth

            variant={
              hasItems
                ? "outline"
                : "primary"
            }

            onClick={() =>
              closeDrawer("cart")
            }
          >

            Continue Shopping

          </Button>

        </div>

      }
    >

      {/* Initial Loading State */}

      {initialLoading && (

        <div
          role="status"

          className="flex min-h-56 flex-col items-center justify-center gap-3"
        >

          <Loader2
            size={30}

            className="animate-spin text-primary"

            aria-hidden="true"
          />

          <p className="text-sm text-muted">

            Loading your shopping cart...

          </p>

        </div>

      )}

      {/* Initial Error State */}

      {initialError && (

        <div
          role="alert"

          className="flex min-h-56 flex-col items-center justify-center gap-3 text-center"
        >

          <AlertCircle
            size={32}
            className="text-danger"
            aria-hidden="true"
          />

          <h3 className="font-semibold">

            Unable to load cart

          </h3>

          <p className="text-sm text-muted">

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

      {/* Existing Cart Error */}

      {!initialError && error && (

        <div
          role="alert"

          className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >

          <div className="flex items-start gap-2">

            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />

            <p className="flex-1">

              {error}

            </p>

            <button
              type="button"

              onClick={clearError}

              aria-label="Dismiss cart error"

              className="shrink-0"
            >

              <X
                size={16}
                aria-hidden="true"
              />

            </button>

          </div>

          <button
            type="button"

            disabled={busy}

            onClick={handleRefresh}

            className="mt-2 text-xs font-semibold underline disabled:opacity-50"
          >

            Refresh cart

          </button>

        </div>

      )}

      {/* WooCommerce Cart Warnings */}

      {hasCartWarnings && (

        <div
          role="status"

          className="mb-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800"
        >

          Please review your cart.
          Some product availability
          or purchase conditions
          may have changed.

        </div>

      )}

      {/* Empty Cart */}

      {empty && (

        <EmptyState
          title="Your cart is empty"

          description="Add products to your cart to start shopping."

          icon={
            <ShoppingBag
              size={32}
              strokeWidth={1.5}
            />
          }

          className="border-none"
        />

      )}

      {/* Cart Items */}

      {hasItems && (

        <div aria-busy={busy}>

          {/* Cart Item Count */}

          <div className="flex items-center justify-between gap-2 border-b border-border pb-3">

            <p
              aria-live="polite"

              className="text-xs text-muted"
            >

              {itemCount}{" "}

              {itemCount === 1
                ? "item"
                : "items"} in your cart

            </p>

            <button
              type="button"

              onClick={handleRefresh}

              disabled={busy}

              aria-label="Refresh shopping cart"

              className="flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-slate-100 hover:text-primary disabled:opacity-50"
            >

              <RefreshCw
                size={16}

                className={
                  status === "loading"
                    ? "animate-spin"
                    : undefined
                }

                aria-hidden="true"
              />

            </button>

          </div>

          {/* Product List */}

          {items.map((item) => (

            <CartDrawerItem
              key={item.key}
              item={item}
            />

          ))}

        </div>

      )}

    </Drawer>
  );
}
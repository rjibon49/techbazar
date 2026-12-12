"use client";

import Link from "next/link";

import {
  ArrowRight,
  LockKeyhole,
} from "lucide-react";

import Button from "@/components/ui/Button";

import {
  formatCartAmount,
} from "@/lib/cart/format";

import type {
  Cart,
} from "@/lib/cart/schemas";

import {
  CHECKOUT_UI_ENABLED,
} from "@/lib/checkout/config";

import {
  useAuthStore,
} from "@/stores/auth-store";

import {
  useCartStore,
} from "@/stores/cart-store";

import CartCouponForm from "./CartCouponForm";

// ==========================================
// Component Props
// ==========================================

interface CartSummaryProps {
  cart: Cart;
}

interface SummaryRowProps {
  label: string;
  value: string;
  discount?: boolean;
}

// ==========================================
// Summary Row
// ==========================================

function SummaryRow({
  label,
  value,
  discount = false,
}: SummaryRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">

      <dt className="text-muted">
        {label}
      </dt>

      <dd
        className={[
          "break-words text-right font-medium",
          discount
            ? "text-success"
            : "text-foreground",
        ].join(" ")}
      >
        {value}
      </dd>

    </div>
  );
}

// ==========================================
// Cart Summary
// ==========================================

export default function CartSummary({
  cart,
}: CartSummaryProps) {
  const totals = cart.totals;

  const authStatus = useAuthStore(
    (state) => state.status,
  );

  const authInitialized = useAuthStore(
    (state) => state.initialized,
  );

  const activeOperation = useAuthStore(
    (state) => state.activeOperation,
  );

  const cartBusy = useCartStore(
    (state) =>
      state.isMutating ||
      state.status === "loading",
  );

  const amount = (
    value: string | null | undefined,
  ) => formatCartAmount(value, totals);

  // ========================================
  // Shipping Information
  // ========================================

  const shippingCalculated =
    cart.needs_shipping &&
    cart.has_calculated_shipping &&
    totals.total_shipping !== null;

  const shipping = shippingCalculated
    ? amount(totals.total_shipping)
    : "Confirmed at checkout";

  // ========================================
  // Guest and Customer Checkout
  // ========================================

  const validAuthState =
    authStatus === "guest" ||
    authStatus === "authenticated";

  const checkoutAvailable =
    CHECKOUT_UI_ENABLED &&
    authInitialized &&
    validAuthState &&
    activeOperation === null &&
    !cartBusy &&
    cart.items.length > 0 &&
    cart.errors.length === 0;

  return (
    <aside
      aria-labelledby="cart-summary-heading"
      className="space-y-5 rounded-xl border border-border bg-surface p-5"
    >

      <h2
        id="cart-summary-heading"
        className="text-xl font-semibold"
      >
        Cart Summary
      </h2>

      <dl className="space-y-3">

        <SummaryRow
          label="Items subtotal"
          value={amount(totals.total_items)}
        />

        {Number(totals.total_discount) > 0 && (
          <SummaryRow
            label="Discount"
            value={`-${amount(totals.total_discount)}`}
            discount
          />
        )}

        <SummaryRow
          label="Shipping"
          value={shipping}
        />

        {Number(totals.total_fees) !== 0 && (
          <SummaryRow
            label="Fees"
            value={amount(totals.total_fees)}
          />
        )}

        {Number(totals.total_tax) !== 0 && (
          <SummaryRow
            label="Tax"
            value={amount(totals.total_tax)}
          />
        )}

      </dl>

      <div className="border-t border-border pt-4">

        <CartCouponForm />

      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border pt-4">

        <span className="font-semibold">
          {shippingCalculated
            ? "Cart Total"
            : "Estimated Total"}
        </span>

        <strong className="text-xl text-primary">
          {amount(totals.total_price)}
        </strong>

      </div>

      {checkoutAvailable ? (

        <Link
          href="/checkout"
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >

          Proceed to Checkout

          <ArrowRight
            size={18}
            aria-hidden="true"
          />

        </Link>

      ) : (

        <Button
          type="button"
          fullWidth
          disabled
        >

          Proceed to Checkout

          <ArrowRight
            size={18}
            aria-hidden="true"
          />

        </Button>

      )}

      {!CHECKOUT_UI_ENABLED && (
        <p className="text-xs text-muted">
          Checkout is currently unavailable.
        </p>
      )}

      {CHECKOUT_UI_ENABLED &&
        !authInitialized && (
          <p className="text-xs text-muted">
            Checking your checkout session...
          </p>
        )}

      <p className="flex items-center justify-center gap-2 text-xs text-muted">

        <LockKeyhole
          size={14}
          aria-hidden="true"
        />

        Secure checkout

      </p>

      <p className="text-xs leading-5 text-muted">
        Final prices and applicable delivery
        charges will be confirmed during checkout.
      </p>

    </aside>
  );
}
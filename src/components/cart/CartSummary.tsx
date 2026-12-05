"use client";

import {
  ArrowRight,
  LockKeyhole,
} from "lucide-react";

import Button from
  "@/components/ui/Button";

import {
  formatCartAmount,
} from "@/lib/cart/format";

import type {
  Cart,
} from "@/lib/cart/schemas";

import CartCouponForm from
  "./CartCouponForm";

// ==========================================
// Component Props
// ==========================================

interface CartSummaryProps {
  cart: Cart;
}

// ==========================================
// Summary Row Props
// ==========================================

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
  const totals =
    cart.totals;

  // ========================================
  // Server-calculated Cart Amounts
  // ========================================

  const subtotal =
    formatCartAmount(
      totals.total_items,
      totals,
    );

  const discount =
    formatCartAmount(
      totals.total_discount,
      totals,
    );

  const fees =
    formatCartAmount(
      totals.total_fees,
      totals,
    );

  const tax =
    formatCartAmount(
      totals.total_tax,
      totals,
    );

  const total =
    formatCartAmount(
      totals.total_price,
      totals,
    );

  // ========================================
  // Shipping Status
  // ========================================

  const shipping =
    !cart.needs_shipping
      ? "Not required"
      : !cart.has_calculated_shipping ||
          totals.total_shipping === null
        ? "Not calculated"
        : formatCartAmount(
            totals.total_shipping,
            totals,
          );

  // ========================================
  // Conditional Summary Rows
  // ========================================

  const hasDiscount =
    Number(totals.total_discount) > 0;

  const hasFees =
    Number(totals.total_fees) !== 0;

  // ========================================
  // Summary Rendering
  // ========================================

  return (
    <aside
      aria-labelledby="cart-summary-heading"

      className="rounded-lg border border-border bg-surface p-5 md:p-6"
    >

      <h2
        id="cart-summary-heading"

        className="text-xl font-semibold text-foreground"
      >

        Order Summary

      </h2>

      <dl className="mt-6 space-y-4">

        {/* Item Subtotal */}

        <SummaryRow
          label="Items subtotal"
          value={subtotal}
        />

        {/* Cart Discounts */}

        {hasDiscount && (

          <SummaryRow
            label="Discount"
            value={`-${discount}`}
            discount
          />

        )}

        {/* Additional Fees */}

        {hasFees && (

          <SummaryRow
            label="Additional fees"
            value={fees}
          />

        )}

        {/* Shipping */}

        <SummaryRow
          label="Shipping"
          value={shipping}
        />

        {/* Tax */}

        <SummaryRow
          label="Tax"
          value={tax}
        />

        {/* Final Cart Total */}

        <div className="flex items-center justify-between gap-3 border-t border-border pt-5">

          <dt className="font-semibold text-foreground">

            Cart Total

          </dt>

          <dd className="break-words text-right text-xl font-semibold text-primary">

            {total}

          </dd>

        </div>

      </dl>

      {/* Shipping Information */}

      {cart.needs_shipping &&
        !cart.has_calculated_shipping && (

          <p className="mt-4 rounded-md bg-slate-50 p-3 text-xs leading-5 text-muted">

            Shipping charges will be
            calculated after your delivery
            address is provided.

          </p>

      )}

      {/* ===================================
          Phase 10.6 — Coupon Management
          =================================== */}

      <div className="mt-5">

        <CartCouponForm />

      </div>

      {/* Checkout — Future Phase */}

      <Button
        fullWidth
        size="lg"
        disabled

        className="mt-6"
      >

        Proceed to Checkout

        <ArrowRight
          size={18}
          aria-hidden="true"
        />

      </Button>

      {/* Checkout Status */}

      <div className="mt-3 flex items-start justify-center gap-2 text-xs leading-5 text-muted">

        <LockKeyhole
          size={14}
          className="mt-0.5 shrink-0"
          aria-hidden="true"
        />

        <span>

          Online checkout is not yet available.

        </span>

      </div>

      {/* Pricing Notice */}

      <p className="mt-5 border-t border-border pt-4 text-xs leading-5 text-muted">

        Product availability, shipping charges
        and final prices will be confirmed
        during checkout.

      </p>

    </aside>
  );
}
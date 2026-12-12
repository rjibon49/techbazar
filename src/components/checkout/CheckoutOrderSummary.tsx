"use client";

import { useState } from "react";

import Button from "@/components/ui/Button";

import {
  formatCartAmount,
} from "@/lib/cart/format";

import type {
  CheckoutResponse,
} from "@/lib/checkout/schemas";

interface Props {
  cart: CheckoutResponse;

  busy: boolean;

  addressConfirmed: boolean;

  onApplyCoupon: (code: string) => Promise<boolean>;

  onRemoveCoupon: (code: string) => Promise<boolean>;
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between gap-4 text-sm">

      <span className="text-muted">
        {label}
      </span>

      <strong className="text-right">
        {value}
      </strong>

    </div>
  );
}

export default function CheckoutOrderSummary({
  cart,
  busy,
  addressConfirmed,
  onApplyCoupon,
  onRemoveCoupon,
}: Props) {

  const [coupon, setCoupon] = useState("");

  const totals = cart.totals;

  const amount = (value: string) =>
    formatCartAmount(value, totals);

  const shippingConfirmed =
    !cart.needs_shipping ||
    (
      addressConfirmed &&
      cart.has_calculated_shipping &&
      cart.shipping_rates.length > 0 &&
      cart.shipping_rates.every(
        (item) =>
          item.shipping_rates.some(
            (rate) => rate.selected,
          ),
      )
    );

  return (
    <aside className="space-y-5 rounded-xl border border-border bg-surface p-5">

      <h2 className="text-xl font-semibold">
        Order Summary
      </h2>

      <div className="divide-y divide-border">

        {cart.items.map((item) => (

          <div
            key={item.key}
            className="flex justify-between gap-4 py-3 text-sm"
          >

            <div className="min-w-0">

              <p className="break-words font-medium">
                {item.name}
              </p>

              <p className="mt-1 text-xs text-muted">
                Quantity: {item.quantity}
              </p>

            </div>

            <strong className="shrink-0">

              {amount(item.totals.line_total)}

            </strong>

          </div>

        ))}

      </div>

      <div className="space-y-3 border-t border-border pt-4">

        <label className="block space-y-2">

          <span className="text-sm font-medium">
            Coupon code
          </span>

          <input
            value={coupon}
            maxLength={200}
            disabled={busy}
            onChange={(event) =>
              setCoupon(event.target.value)
            }
            placeholder="Enter coupon code"
            className="h-11 w-full rounded-md border border-border bg-background px-3 text-sm"
          />

        </label>

        <Button
          type="button"
          variant="outline"
          fullWidth
          disabled={busy || !coupon.trim()}
          onClick={async () => {
            const success =
              await onApplyCoupon(coupon.trim());

            if (success) {
              setCoupon("");
            }
          }}
        >
          Apply Coupon
        </Button>

        {cart.coupons.map((item) => (

          <div
            key={item.code}
            className="flex items-center justify-between gap-3 rounded-md bg-primary/5 p-3 text-sm"
          >

            <span className="break-all">
              {item.code}
            </span>

            <button
              type="button"
              disabled={busy}
              className="font-medium text-primary underline"
              onClick={() =>
                void onRemoveCoupon(item.code)
              }
            >
              Remove
            </button>

          </div>

        ))}

      </div>

      <div className="space-y-3 border-t border-border pt-4">

        <SummaryRow
          label="Items subtotal"
          value={amount(totals.total_items)}
        />

        <SummaryRow
          label="Discount"
          value={`-${amount(totals.total_discount)}`}
        />

        <SummaryRow
          label="Shipping"
          value={
            !cart.needs_shipping
              ? "Not required"
              : shippingConfirmed &&
                  totals.total_shipping !== null
                ? amount(totals.total_shipping)
                : "Not confirmed"
          }
        />

        <SummaryRow
          label="Fees"
          value={amount(totals.total_fees)}
        />

        <SummaryRow
          label="Tax"
          value={amount(totals.total_tax)}
        />

        <div className="flex justify-between gap-4 border-t border-border pt-4">

          <strong>
            {shippingConfirmed
              ? "Total"
              : "Estimated total"}
          </strong>

          <strong className="text-xl text-primary">
            {amount(totals.total_price)}
          </strong>

        </div>

        {!shippingConfirmed && (
          <p className="text-xs text-muted">
            The displayed total may change after
            delivery charges are confirmed.
          </p>
        )}

      </div>

    </aside>
  );
}
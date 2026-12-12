"use client";

import {
  formatCartAmount,
} from "@/lib/cart/format";

import type {
  CheckoutResponse,
} from "@/lib/checkout/schemas";

interface Props {
  cart: CheckoutResponse;

  addressConfirmed: boolean;

  disabled: boolean;

  onSelect: (
    packageId: number,
    rateId: string,
  ) => void;
}

export default function CheckoutShippingMethods({
  cart,
  addressConfirmed,
  disabled,
  onSelect,
}: Props) {

  if (!cart.needs_shipping) {
    return (
      <p className="text-sm text-muted">
        No delivery is required for these products.
      </p>
    );
  }

  if (!addressConfirmed) {
    return (
      <p className="rounded-md border border-border p-4 text-sm text-muted">
        Enter your delivery address and calculate
        shipping to see available methods.
      </p>
    );
  }

  if (
    !cart.has_calculated_shipping ||
    cart.shipping_rates.length === 0 ||
    cart.shipping_rates.some(
      (item) => item.shipping_rates.length === 0,
    )
  ) {
    return (
      <p
        role="alert"
        className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
      >
        No delivery methods are currently available.
        Check your address and try again.
      </p>
    );
  }

  return (
    <div className="space-y-4">

      {cart.shipping_rates.map((item) => (

        <fieldset
          key={item.package_id}
          disabled={disabled}
          className="space-y-2"
        >

          <legend className="mb-2 text-sm font-medium">
            {item.name}
          </legend>

          {item.shipping_rates.map((rate) => (

            <label
              key={rate.rate_id}
              className={[
                "flex cursor-pointer items-center gap-3 rounded-md border p-4",
                rate.selected
                  ? "border-primary bg-primary/5"
                  : "border-border",
              ].join(" ")}
            >

              <input
                type="radio"
                name={`shipping-${item.package_id}`}
                checked={rate.selected}
                onChange={() =>
                  onSelect(
                    item.package_id,
                    rate.rate_id,
                  )
                }
                className="accent-primary"
              />

              <span className="flex-1 text-sm font-medium">
                {rate.name}
              </span>

              <strong className="text-sm">

                {formatCartAmount(
                  rate.price,
                  cart.totals,
                )}

              </strong>

            </label>

          ))}

        </fieldset>

      ))}

    </div>
  );
}
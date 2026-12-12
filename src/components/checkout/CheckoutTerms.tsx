"use client";

import {
  CHECKOUT_CONFIG,
} from "@/lib/checkout/config";

interface Props {
  accepted: boolean;

  disabled?: boolean;

  onChange: (
    accepted: boolean,
  ) => void;
}

export default function CheckoutTerms({
  accepted,

  disabled = false,

  onChange,
}: Props) {
  const termsUrl =
    CHECKOUT_CONFIG.termsUrl;

  return (
    <section className="space-y-3 rounded-xl border border-border bg-surface p-5">

      <h2 className="text-base font-semibold">
        Terms & Conditions
      </h2>

      {termsUrl ? (

        <label className="flex items-start gap-3 text-sm leading-6">

          <input
            type="checkbox"
            checked={accepted}
            disabled={disabled}
            className="mt-1 accent-primary"
            onChange={(event) =>
              onChange(
                event.target.checked,
              )
            }
          />

          <span>

            I have read and agree to the{" "}

            <a
              href={termsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline"
            >
              Terms & Conditions
            </a>

            .

          </span>

        </label>

      ) : (

        <p
          role="alert"
          className="text-sm text-muted"
        >
          Checkout terms are not configured yet.
        </p>

      )}

      <p className="text-xs leading-5 text-muted">
        You must confirm the current terms before
        submitting an order.
      </p>

    </section>
  );
}
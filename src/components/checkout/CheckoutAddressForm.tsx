"use client";

import type {
  ShippingAddress,
} from "@/lib/checkout/schemas";

import {
  BANGLADESH_DISTRICTS,
} from "@/lib/checkout/districts";

// ==========================================
// Component Props
// ==========================================

interface Props {
  value: ShippingAddress;

  onChange: (
    value: ShippingAddress,
  ) => void;

  disabled?: boolean;
}

// ==========================================
// Shared Input Style
// ==========================================

const inputClass =
  "h-11 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-primary disabled:opacity-50";

// ==========================================
// Address Form
// ==========================================

export default function CheckoutAddressForm({
  value,
  onChange,
  disabled = false,
}: Props) {

  function update<K extends keyof ShippingAddress>(
    key: K,
    next: ShippingAddress[K],
  ) {
    onChange({
      ...value,
      [key]: next,
    });
  }

  return (
    <fieldset
      disabled={disabled}
      className="space-y-4"
    >

      <div className="grid gap-4 sm:grid-cols-2">

        <label className="block space-y-2">

          <span className="text-sm font-medium">
            First name *
          </span>

          <input
            className={inputClass}
            autoComplete="given-name"
            required
            maxLength={100}
            value={value.first_name}
            onChange={(event) =>
              update(
                "first_name",
                event.target.value,
              )
            }
          />

        </label>

        <label className="block space-y-2">

          <span className="text-sm font-medium">
            Last name *
          </span>

          <input
            className={inputClass}
            autoComplete="family-name"
            required
            maxLength={100}
            value={value.last_name}
            onChange={(event) =>
              update(
                "last_name",
                event.target.value,
              )
            }
          />

        </label>

      </div>

      <label className="block space-y-2">

        <span className="text-sm font-medium">
          Company name (optional)
        </span>

        <input
          className={inputClass}
          autoComplete="organization"
          maxLength={100}
          value={value.company}
          onChange={(event) =>
            update("company", event.target.value)
          }
        />

      </label>

      <label className="block space-y-2">

        <span className="text-sm font-medium">
          Country
        </span>

        <input
          className={`${inputClass} bg-slate-50`}
          value="Bangladesh"
          readOnly
        />

      </label>

      <div className="grid gap-4 sm:grid-cols-2">

        <label className="block space-y-2">

          <span className="text-sm font-medium">
            District *
          </span>

          <select
            className={inputClass}
            required
            value={value.state}
            onChange={(event) =>
              update("state", event.target.value)
            }
          >

            <option value="">
              Select district
            </option>

            {BANGLADESH_DISTRICTS.map(
              (district) => (
                <option
                  key={district.code}
                  value={district.code}
                >
                  {district.name}
                </option>
              ),
            )}

          </select>

        </label>

        <label className="block space-y-2">

          <span className="text-sm font-medium">
            City / Upazila *
          </span>

          <input
            className={inputClass}
            required
            maxLength={100}
            value={value.city}
            onChange={(event) =>
              update("city", event.target.value)
            }
          />

        </label>

      </div>

      <label className="block space-y-2">

        <span className="text-sm font-medium">
          Street address *
        </span>

        <input
          className={inputClass}
          autoComplete="address-line1"
          required
          maxLength={200}
          placeholder="House, road and area"
          value={value.address_1}
          onChange={(event) =>
            update("address_1", event.target.value)
          }
        />

      </label>

      <label className="block space-y-2">

        <span className="text-sm font-medium">
          Apartment / Floor (optional)
        </span>

        <input
          className={inputClass}
          autoComplete="address-line2"
          maxLength={200}
          value={value.address_2}
          onChange={(event) =>
            update("address_2", event.target.value)
          }
        />

      </label>

      <label className="block space-y-2">

        <span className="text-sm font-medium">
          Postcode
        </span>

        <input
          className={inputClass}
          autoComplete="postal-code"
          inputMode="numeric"
          maxLength={20}
          value={value.postcode}
          onChange={(event) =>
            update("postcode", event.target.value)
          }
        />

      </label>

    </fieldset>
  );
}
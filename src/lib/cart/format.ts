import {
  formatProductAmount,
  parseMinorPrice,
} from "@/lib/product-details/pricing";

import type {
  CartTotals,
} from "./schemas";

// ==========================================
// Cart Currency Information
// ==========================================

type CartCurrency = Pick<
  CartTotals,
  | "currency_code"
  | "currency_symbol"
  | "currency_minor_unit"
  | "currency_prefix"
  | "currency_suffix"
>;

// ==========================================
// Format WooCommerce Cart Amount
// ==========================================

export function formatCartAmount(
  value: string | null | undefined,
  currency: CartCurrency,
): string {
  const amount =
    parseMinorPrice(value);

  if (amount === null) {
    return "Not calculated";
  }

  return formatProductAmount(
    amount,
    {
      code:
        currency.currency_code,

      symbol:
        currency.currency_symbol,

      minorUnit:
        currency.currency_minor_unit,

      prefix:
        currency.currency_prefix,

      suffix:
        currency.currency_suffix,
    },
  );
}
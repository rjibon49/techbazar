import type {
  WooProductPrices,
} from "@/types/woocommerce";

import { decodeWooText } from "./text";

export function parseWooPrice(
  value: string,
  minorUnit: number,
): number {
  if (value.trim() === "") {
    return 0;
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return 0;
  }

  return amount / Math.pow(10, minorUnit);
}

export function formatWooPrice(
  prices: WooProductPrices,
  priceType:
    | "price"
    | "regular_price"
    | "sale_price" = "price",
): string {
  const value = prices[priceType];

  if (
    value.trim() === "" ||
    !Number.isFinite(Number(value))
  ) {
    return "";
  }

  const amount = parseWooPrice(
    value,
    prices.currency_minor_unit,
  );

  const formattedAmount = new Intl.NumberFormat(
    "en-US",
    {
      minimumFractionDigits:
        prices.currency_minor_unit,

      maximumFractionDigits:
        prices.currency_minor_unit,
    },
  ).format(amount);

  const prefix = decodeWooText(
    prices.currency_prefix ??
      prices.currency_symbol ??
      "",
  ).trim();

  const suffix = decodeWooText(
    prices.currency_suffix ?? "",
  ).trim();

  return `${prefix}${formattedAmount}${suffix}`;
}
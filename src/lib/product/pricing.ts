import type {
  WooProduct,
} from "@/types/woocommerce";

import {
  formatWooPrice,
} from "@/lib/woocommerce/price";

export function getDiscountPercentage(
  product: WooProduct,
): number {
  if (
    !product.on_sale ||
    product.prices.price_range
  ) {
    return 0;
  }

  const regularValue =
    product.prices.regular_price;

  const currentValue =
    product.prices.price;

  if (
    !regularValue.trim() ||
    !currentValue.trim()
  ) {
    return 0;
  }

  const regular = Number(regularValue);
  const current = Number(currentValue);

  if (
    !Number.isFinite(regular) ||
    !Number.isFinite(current) ||
    regular <= 0 ||
    current < 0 ||
    current >= regular
  ) {
    return 0;
  }

  return Math.floor(
    ((regular - current) / regular) * 100,
  );
}

export function getProductPriceRange(
  product: WooProduct,
): string | null {
  const range =
    product.prices.price_range;

  if (!range) {
    return null;
  }

  const minimum = formatWooPrice({
    ...product.prices,

    price: range.min_amount,
  });

  const maximum = formatWooPrice({
    ...product.prices,

    price: range.max_amount,
  });

  if (!minimum || !maximum) {
    return null;
  }

  if (
    range.min_amount ===
    range.max_amount
  ) {
    return minimum;
  }

  return `${minimum} – ${maximum}`;
}

export function hasProductDiscount(
  product: WooProduct,
): boolean {
  if (
    !product.on_sale ||
    product.prices.price_range ||
    !product.prices.regular_price.trim() ||
    !product.prices.price.trim()
  ) {
    return false;
  }

  const regular = Number(
    product.prices.regular_price,
  );

  const current = Number(
    product.prices.price,
  );

  return (
    Number.isFinite(regular) &&
    Number.isFinite(current) &&
    current >= 0 &&
    regular > current
  );
}
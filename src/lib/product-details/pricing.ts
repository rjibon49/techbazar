import type {
  WooProduct,
} from "@/types/woocommerce";

import type {
  ProductCurrency,
  ProductPricing,
} from "./types";

// ==========================================
// Parse Safe Minor-Unit Price
// ==========================================

export function parseMinorPrice(
  value: unknown,
): number | null {
  if (
    typeof value !== "string" ||
    !/^\d+$/.test(value)
  ) {
    return null;
  }

  const amount = Number(value);

  if (
    !Number.isSafeInteger(amount) ||
    amount < 0
  ) {
    return null;
  }

  return amount;
}

// ==========================================
// Normalize Product Currency
// ==========================================

function getProductCurrency(
  product: WooProduct,
): ProductCurrency | null {
  const prices = product.prices;

  if (!prices) {
    return null;
  }

  const minorUnit =
    prices.currency_minor_unit;

  if (
    !Number.isSafeInteger(minorUnit) ||
    minorUnit < 0 ||
    minorUnit > 6
  ) {
    return null;
  }

  return {
    code: prices.currency_code,

    symbol: prices.currency_symbol,

    minorUnit,

    prefix:
      prices.currency_prefix ?? "",

    suffix:
      prices.currency_suffix ?? "",
  };
}

// ==========================================
// Format Currency Minor Units
// ==========================================

export function formatProductAmount(
  amount: number,

  currency: ProductCurrency,
): string {
  if (
    !Number.isSafeInteger(amount) ||
    amount < 0
  ) {
    return "Price unavailable";
  }

  const majorAmount =
    amount / 10 ** currency.minorUnit;

  try {
    return new Intl.NumberFormat(
      "en-BD",
      {
        style: "currency",

        currency: currency.code,

        minimumFractionDigits:
          currency.minorUnit,

        maximumFractionDigits:
          currency.minorUnit,
      },
    ).format(majorAmount);
  } catch {
    return (
      currency.prefix +
      majorAmount.toFixed(
        currency.minorUnit,
      ) +
      currency.suffix
    );
  }
}

// ==========================================
// Calculate Percentage Discount
// ==========================================

export function calculateProductDiscount(
  regularMinor: number,

  currentMinor: number,
): number | null {
  if (
    regularMinor <= 0 ||
    currentMinor < 0 ||
    currentMinor >= regularMinor
  ) {
    return null;
  }

  const percentage = Math.floor(
    (
      (
        regularMinor - currentMinor
      ) / regularMinor
    ) * 100,
  );

  return percentage > 0
    ? percentage
    : null;
}

// ==========================================
// Build Product Pricing Model
// ==========================================

export function getProductPricing(
  product: WooProduct,
): ProductPricing {
  const currency =
    getProductCurrency(product);

  const prices = product.prices;

  const currentMinor =
    parseMinorPrice(prices?.price);

  const regularMinor =
    parseMinorPrice(
      prices?.regular_price,
    );

  const saleMinor =
    parseMinorPrice(
      prices?.sale_price,
    );

  // ========================================
  // Variable Product Price Range
  // ========================================

  const rawMinimum =
    parseMinorPrice(
      prices?.price_range?.min_amount,
    );

  const rawMaximum =
    parseMinorPrice(
      prices?.price_range?.max_amount,
    );

  const validRange =
    rawMinimum !== null &&
    rawMaximum !== null &&
    rawMaximum >= rawMinimum;

  const minimumMinor =
    validRange
      ? rawMinimum
      : null;

  const maximumMinor =
    validRange
      ? rawMaximum
      : null;

  const hasPriceRange =
    minimumMinor !== null &&
    maximumMinor !== null &&
    maximumMinor > minimumMinor;

  // ========================================
  // Product Sale Validation
  // ========================================

  const isOnSale =
    product.on_sale === true;

  // Only show an exact discount when
  // the product has a known single price.

  const validExactDiscount =
  (
    product.type === "simple" ||
    product.type === "variation"
  ) &&
  !hasPriceRange &&
  isOnSale &&
  regularMinor !== null &&
  currentMinor !== null &&
  regularMinor > currentMinor;

  const savingsMinor =
    validExactDiscount
      ? regularMinor - currentMinor
      : null;

  const discountPercentage =
    validExactDiscount
      ? calculateProductDiscount(
          regularMinor,
          currentMinor,
        )
      : null;

  // ========================================
  // Format Display Labels
  // ========================================

  function label(
    amount: number | null,
  ): string | null {
    return (
      currency &&
      amount !== null
    )
      ? formatProductAmount(
          amount,
          currency,
        )
      : null;
  }

  let priceRangeLabel:
    string | null = null;

  if (
    currency &&
    minimumMinor !== null &&
    maximumMinor !== null
  ) {
    const minimumLabel =
      formatProductAmount(
        minimumMinor,
        currency,
      );

    const maximumLabel =
      formatProductAmount(
        maximumMinor,
        currency,
      );

    priceRangeLabel =
      minimumMinor === maximumMinor
        ? minimumLabel
        : `${minimumLabel} – ${maximumLabel}`;
  }

  return {
    currency,

    currentMinor,

    regularMinor,

    saleMinor,

    minimumMinor,

    maximumMinor,

    savingsMinor,

    discountPercentage,

    isOnSale,

    hasPriceRange,

    currentLabel:
      label(currentMinor),

    regularLabel:
      validExactDiscount
        ? label(regularMinor)
        : null,

    savingsLabel:
      label(savingsMinor),

    priceRangeLabel,
  };
}

// ==========================================
// Estimated Product Subtotal
// ==========================================

export function calculateProductSubtotal(
  unitPriceMinor: number,

  quantity: number,
): number | null {
  if (
    !Number.isSafeInteger(unitPriceMinor) ||
    unitPriceMinor < 0 ||
    !Number.isSafeInteger(quantity) ||
    quantity <= 0
  ) {
    return null;
  }

  const subtotal =
    unitPriceMinor * quantity;

  return Number.isSafeInteger(subtotal)
    ? subtotal
    : null;
}
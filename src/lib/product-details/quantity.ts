import type {
  WooProduct,
} from "@/types/woocommerce";

import type {
  ProductQuantityLimits,
} from "./types";

import {
  getProductInventory,
} from "./inventory";

// ==========================================
// Quantity Configuration
// ==========================================

export const PRODUCT_QUANTITY_CONFIG = {
  fallbackMaximum: 99,

  absoluteMaximum: 9999,
} as const;

// ==========================================
// Validate Positive Integer
// ==========================================

function positiveInteger(
  value: unknown,
): number | null {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value <= 0
  ) {
    return null;
  }

  return value;
}

// ==========================================
// Resolve Product Quantity Limits
// ==========================================

export function getProductQuantityLimits(
  product: WooProduct,
): ProductQuantityLimits {
  const inventory =
    getProductInventory(product);

  const cartOptions =
    product.add_to_cart;

  // ========================================
  // API Quantity Configuration
  // ========================================

  const rawMinimum =
    positiveInteger(
      cartOptions?.minimum,
    );

  const rawMaximum =
    positiveInteger(
      cartOptions?.maximum,
    );

  const rawStep =
    positiveInteger(
      cartOptions?.multiple_of,
    );

  const source: ProductQuantityLimits["source"] =
    rawMinimum !== null &&
    rawMaximum !== null &&
    rawStep !== null
      ? "api"
      : "fallback";

  // ========================================
  // Purchase Eligibility
  // ========================================

  const canSelectQuantity =
  (
    product.type === "simple" ||
    product.type === "variation"
  ) &&
  product.has_options !== true &&
  inventory.isPurchasable &&
  (
    inventory.isInStock ||
    inventory.isOnBackorder
  );

  // ========================================
  // Individually Sold Product
  // ========================================

  if (inventory.soldIndividually) {
    return {
      minimum: 1,

      maximum: 1,

      step: 1,

      soldIndividually: true,

      enabled: false,

      source,
    };
  }

  // ========================================
  // Resolve Quantity Step
  // ========================================

  const step =
    rawStep ?? 1;

  // ========================================
  // Resolve Minimum Quantity
  // ========================================

  const minimum =
    Math.ceil(
      (rawMinimum ?? 1) / step,
    ) * step;

  // ========================================
  // Resolve Maximum Quantity
  // ========================================

  const maximumLimit =
    Math.min(
      rawMaximum ??
        PRODUCT_QUANTITY_CONFIG.fallbackMaximum,

      PRODUCT_QUANTITY_CONFIG.absoluteMaximum,
    );

  const maximum =
    Math.floor(
      maximumLimit / step,
    ) * step;

  // ========================================
  // Detect Unsupported Quantity Limits
  // ========================================

  const hasUnsupportedLimits =
    (
      cartOptions?.minimum !== undefined &&
      rawMinimum === null
    ) ||
    (
      cartOptions?.maximum !== undefined &&
      rawMaximum === null
    ) ||
    (
      cartOptions?.multiple_of !== undefined &&
      rawStep === null
    );

  const validLimits =
    !hasUnsupportedLimits &&
    Number.isSafeInteger(minimum) &&
    Number.isSafeInteger(maximum) &&
    minimum > 0 &&
    maximum >= minimum &&
    minimum <=
      PRODUCT_QUANTITY_CONFIG.absoluteMaximum;

  // ========================================
  // Invalid Quantity Configuration
  // ========================================

  if (!validLimits) {
    return {
      minimum: 1,

      maximum: 1,

      step: 1,

      soldIndividually: false,

      enabled: false,

      source: "fallback",
    };
  }

  // ========================================
  // Valid Quantity Configuration
  // ========================================

  return {
    minimum,

    maximum,

    step,

    soldIndividually: false,

    enabled:
      canSelectQuantity &&
      maximum > minimum,

    source,
  };
}

// ==========================================
// Normalize Selected Product Quantity
// ==========================================

export function normalizeProductQuantity(
  value: number,

  limits: ProductQuantityLimits,
): number {
  if (!Number.isSafeInteger(value)) {
    return limits.minimum;
  }

  // Ensure valid quantity configuration.

  if (
    !Number.isSafeInteger(limits.step) ||
    limits.step <= 0 ||
    limits.maximum < limits.minimum
  ) {
    return limits.minimum;
  }

  // Keep the quantity within its limits.

  const bounded = Math.min(
    Math.max(
      value,

      limits.minimum,
    ),

    limits.maximum,
  );

  // Align the quantity to its increment.

  const aligned =
    limits.minimum +
    Math.floor(
      (
        bounded - limits.minimum
      ) / limits.step,
    ) * limits.step;

  return Math.min(
    Math.max(
      aligned,

      limits.minimum,
    ),

    limits.maximum,
  );
}
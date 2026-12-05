import type {
  WooProduct,
} from "@/types/woocommerce";

import type {
  ProductInventory,
} from "./types";

// ==========================================
// Normalize Product Inventory
// ==========================================

export function getProductInventory(
  product: WooProduct,
): ProductInventory {
  const isInStock =
    product.is_in_stock === true;

  const isPurchasable =
    product.is_purchasable === true;

  const isOnBackorder =
    product.is_on_backorder === true;

  const soldIndividually =
    product.sold_individually === true;

  const remaining =
    product.low_stock_remaining;

  const lowStockRemaining =
    typeof remaining === "number" &&
    Number.isSafeInteger(remaining) &&
    remaining > 0
      ? remaining
      : null;

  const base = {
    isInStock,

    isPurchasable,

    isOnBackorder,

    lowStockRemaining,

    soldIndividually,
  };

  // ========================================
  // Out of Stock
  // ========================================

  if (!isInStock && !isOnBackorder) {
    return {
      ...base,

      status: "out_of_stock",

      label: "Out of Stock",
    };
  }

  // ========================================
  // Unavailable Product
  // ========================================

  if (!isPurchasable) {
    return {
      ...base,

      status: "unavailable",

      label: "Currently Unavailable",
    };
  }

  // ========================================
  // Backorder
  // ========================================

  if (isOnBackorder) {
    return {
      ...base,

      status: "backorder",

      label: "Available on Backorder",
    };
  }

  // ========================================
  // Low Stock
  // ========================================

  if (lowStockRemaining !== null) {
    return {
      ...base,

      status: "low_stock",

      label:
        `Only ${lowStockRemaining} left in stock`,
    };
  }

  // ========================================
  // Available Product
  // ========================================

  return {
    ...base,

    status: "in_stock",

    label: "In Stock",
  };
}
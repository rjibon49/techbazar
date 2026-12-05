import type {
  WooProduct,
} from "@/types/woocommerce";

// ==========================================
// Product Details Image
// ==========================================

export interface ProductDetailsImage {
  id: number;

  src: string;

  alt: string;
}

// ==========================================
// Normalized Product Details
// ==========================================

export interface ProductDetails {
  id: number;

  name: string;

  slug: string;

  href: string;

  type: string;

  sku: string;

  shortDescription: string;

  description: string;

  images: ProductDetailsImage[];

  isInStock: boolean;

  isOnSale: boolean;

  isPurchasable: boolean;

  priceLabel: string | null;

  // Preserve validated WooCommerce data
  // for future product detail components.

  product: WooProduct;
}

// ==========================================
// Product Details Result
// ==========================================

export type ProductDetailsResult =
  | {
      status: "ready";

      details: ProductDetails;
    }
  | {
      status: "not_found";
    }
  | {
      status: "unavailable";
    };

// ==========================================
// Phase 9.3
// Product Pricing and Inventory
// ==========================================

export interface ProductCurrency {
  code: string;

  symbol: string;

  minorUnit: number;

  prefix: string;

  suffix: string;
}

// ==========================================
// Product Pricing
// ==========================================

export interface ProductPricing {
  currency: ProductCurrency | null;

  currentMinor: number | null;

  regularMinor: number | null;

  saleMinor: number | null;

  minimumMinor: number | null;

  maximumMinor: number | null;

  savingsMinor: number | null;

  discountPercentage: number | null;

  isOnSale: boolean;

  hasPriceRange: boolean;

  currentLabel: string | null;

  regularLabel: string | null;

  savingsLabel: string | null;

  priceRangeLabel: string | null;
}

// ==========================================
// Product Inventory
// ==========================================

export type ProductAvailabilityStatus =
  | "in_stock"
  | "low_stock"
  | "out_of_stock"
  | "backorder"
  | "unavailable";

export interface ProductInventory {
  status: ProductAvailabilityStatus;

  label: string;

  isInStock: boolean;

  isPurchasable: boolean;

  isOnBackorder: boolean;

  lowStockRemaining: number | null;

  soldIndividually: boolean;
}

// ==========================================
// Product Quantity Limits
// ==========================================

export interface ProductQuantityLimits {
  minimum: number;

  maximum: number;

  step: number;

  soldIndividually: boolean;

  enabled: boolean;

  source: "api" | "fallback";
}
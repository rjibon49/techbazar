import type {
  ProductDetailsImage,
  ProductPricing,
  ProductInventory,
  ProductQuantityLimits,
} from "./types";

// ==========================================
// Variation Attribute Option
// ==========================================

export interface VariationOption {
  value: string;

  label: string;
}

// ==========================================
// Variation Attribute Group
// ==========================================

export interface VariationAttributeGroup {
  key: string;

  name: string;

  options: VariationOption[];
}

// ==========================================
// Selected Attributes
// ==========================================

export type VariationSelection =
  Record<string, string>;

// ==========================================
// Normalized Product Variation
// ==========================================

export interface ProductVariation {
  id: number;

  parentId: number;

  sku: string;

  attributes: Record<
    string,
    string | null
  >;

  pricing: ProductPricing;

  inventory: ProductInventory;

  quantityLimits:
    ProductQuantityLimits;

  images: ProductDetailsImage[];
}

// ==========================================
// Variable Product Configuration
// ==========================================

export interface VariableProductData {
  parentId: number;

  groups: VariationAttributeGroup[];

  variations: ProductVariation[];
}

// ==========================================
// Variation Service Result
// ==========================================

export type VariableProductResult =
  | {
      status: "ready";

      data: VariableProductData;
    }
  | {
      status: "empty";
    }
  | {
      status: "unavailable";
    };

// ==========================================
// Variation Resolution Result
// ==========================================

export type VariationMatchResult =
  | {
      status: "incomplete";
    }
  | {
      status: "no_match";
    }
  | {
      status: "ambiguous";
    }
  | {
      status: "matched";

      variation: ProductVariation;
    };
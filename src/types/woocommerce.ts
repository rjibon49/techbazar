import type { z } from "zod";

import type {
  storeProductSchema,
  storeCategorySchema,
  productImageSchema,
  productCategorySchema,
  productPricesSchema,
  productAttributeSchema,
  productAttributeTermSchema,
  productAddToCartSchema,
  productVariationAttributeSchema,
  productVariationReferenceSchema,
  storeVariationSchema,
} from "@/lib/woocommerce/schemas";

// ==========================================
// WooCommerce Product Types
// ==========================================

export type WooProduct = z.infer<
  typeof storeProductSchema
>;

export type WooCategory = z.infer<
  typeof storeCategorySchema
>;

export type WooProductImage = z.infer<
  typeof productImageSchema
>;

export type WooProductCategory = z.infer<
  typeof productCategorySchema
>;

export type WooProductPrices = z.infer<
  typeof productPricesSchema
>;

export type WooProductAttribute = z.infer<
  typeof productAttributeSchema
>;

export type WooProductAttributeTerm = z.infer<
  typeof productAttributeTermSchema
>;

export type WooProductAddToCart = z.infer<
  typeof productAddToCartSchema
>;

// ==========================================
// Phase 9.4 — Variation Types
// ==========================================

export type WooProductVariationAttribute =
  z.infer<
    typeof productVariationAttributeSchema
  >;

export type WooProductVariationReference =
  z.infer<
    typeof productVariationReferenceSchema
  >;

export type WooProductVariation =
  z.infer<
    typeof storeVariationSchema
  >;

// ==========================================
// Product Catalog Visibility
// ==========================================

export type WooCatalogVisibility =
  | "any"
  | "visible"
  | "catalog"
  | "search"
  | "hidden";

// ==========================================
// Product Sorting
// ==========================================

export type WooProductOrderBy =
  | "date"
  | "id"
  | "title"
  | "price"
  | "popularity"
  | "rating"
  | "menu_order"
  | "include";

export type WooSortOrder =
  | "asc"
  | "desc";

export type WooProductStockStatus =
  | "instock"
  | "outofstock"
  | "onbackorder";

// ==========================================
// Product Attribute Filter
// ==========================================

export interface WooProductAttributeFilter {
  attribute: string;

  termId: number;
}

// ==========================================
// Product Query Interface
// ==========================================

export interface WooProductQuery {
  page?: number;

  perPage?: number;

  search?: string;

  sku?: string;

  slug?: string;

  category?: number;

  include?: number[];

  featured?: boolean;

  onSale?: boolean;

  brand?: number | string;

  catalogVisibility?:
    WooCatalogVisibility;

  order?: WooSortOrder;

  orderBy?: WooProductOrderBy;

  minPrice?: number;

  maxPrice?: number;

  stockStatus?:
    WooProductStockStatus[];

  attributes?:
    WooProductAttributeFilter[];
}

// ==========================================
// Generic Paginated API Response
// ==========================================

export interface WooPaginatedResponse<T> {
  items: T[];

  total: number | null;

  totalPages: number | null;
}
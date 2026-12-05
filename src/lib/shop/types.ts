import type {
  WooProduct,
} from "@/types/woocommerce";

import type {
  ShopPageSize,
} from "./config";

import type {
  ShopActiveFilters,
} from "./filters/types";

import type {
  ShopSort,
} from "./sorting";

// ==========================================
// URL Search Parameters
// ==========================================

export type ShopSearchParams = Record<
  string,
  string | string[] | undefined
>;

// ==========================================
// Shop Listing Query
// ==========================================

export interface ShopQuery {
  page: number;

  perPage: ShopPageSize;

  sort?: ShopSort;

  filters?: ShopActiveFilters;
}

// ==========================================
// Shop Product Listing Result
// ==========================================

export interface ShopProductResult {
  status:
    | "ready"
    | "empty"
    | "unavailable"
    | "out_of_range";

  products: WooProduct[];

  total: number | null;

  totalPages: number | null;

  page: number;

  perPage: number;

  hasPreviousPage: boolean;

  hasNextPage: boolean;

  startIndex: number;

  endIndex: number;
}

// ==========================================
// Shop Category
// ==========================================

export interface ShopCategory {
  id: number;

  name: string;

  slug: string;

  count: number;

  parent: number;

  href: string;
}

// ==========================================
// Shop Category Result
// ==========================================

export interface ShopCategoryResult {
  status: "ready" | "empty" | "unavailable";

  categories: ShopCategory[];
}
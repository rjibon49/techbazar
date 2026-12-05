import type {
  WooProductQuery,
  WooProductOrderBy,
  WooSortOrder,
} from "@/types/woocommerce";

import type {
  HomepageSection,
  ProductSectionType,
} from "./types";

import {
  normalizeInteger,
  normalizeProductLimit,
} from "./config";

import {
  isProductSection,
} from "./types";

import {
  normalizeSelectedProductIds,
} from "./selected-products";

// ==========================================
// Supported Product Sorting
// ==========================================

const ALLOWED_ORDER_BY = [
  "date",
  "id",
  "title",
  "price",
  "popularity",
  "rating",
  "menu_order",
] as const;

const DEFAULT_ORDER_BY: Record<
  ProductSectionType,
  WooProductOrderBy
> = {
  latest_products: "date",

  featured_products: "date",

  best_selling: "popularity",

  top_rated: "rating",

  sale_products: "date",

  category_products: "date",

  selected_products: "include",
};

// ==========================================
// Sorting Validation
// ==========================================

function normalizeOrderBy(
  value: unknown,

  fallback: WooProductOrderBy,
): WooProductOrderBy {
  const valid =
    ALLOWED_ORDER_BY.find(
      (item) => item === value,
    );

  return valid ?? fallback;
}

function normalizeOrder(
  value: unknown,
): WooSortOrder {
  return value === "asc"
    ? "asc"
    : "desc";
}

// ==========================================
// Build Homepage Product Query
// ==========================================

export function buildHomepageProductQuery(
  section: HomepageSection,
): WooProductQuery | null {
  if (!isProductSection(section.type)) {
    return null;
  }

  const limit = normalizeProductLimit(
    section.item_limit,
  );

  const source = section.query;

  const perPage = Math.min(
    normalizeInteger(
      source?.per_page,
      limit,
      1,
      48,
    ),
    limit,
  );

  const page = normalizeInteger(
    source?.page,
    1,
    1,
    100,
  );

  const query: WooProductQuery = {
    page,

    perPage,

    order: normalizeOrder(
      source?.order,
    ),

    orderBy: normalizeOrderBy(
      source?.orderby,
      DEFAULT_ORDER_BY[section.type],
    ),

    // Public homepage must only retrieve
    // products visible in the catalog.

    catalogVisibility: "catalog",
  };

  // ========================================
  // Section-specific Constraints
  // ========================================

  switch (section.type) {
    case "latest_products":

      break;

    case "featured_products":

      query.featured = true;

      break;

    case "best_selling":

      query.orderBy = "popularity";

      query.order = "desc";

      break;

    case "top_rated":

      query.orderBy = "rating";

      query.order = "desc";

      break;

    case "sale_products":

      query.onSale = true;

      break;

    case "category_products": {
        const categoryId =
            section.category_id;

        if (
            typeof categoryId !== "number" ||
            !Number.isSafeInteger(categoryId) ||
            categoryId <= 0
        ) {
            return null;
        }

        query.category = categoryId;

        break;
    }

    case "selected_products": {
        const ids =
            normalizeSelectedProductIds(
            section.product_ids,
            limit,
            );

        if (!ids.length) {
            return null;
        }

        query.page = 1;

        query.perPage = ids.length;

        query.include = ids;

        query.orderBy = "include";

        query.order = "asc";

        break;
    }
  }

  return query;
}
import type {
  ProductSectionType,
} from "./types";

export const homepageConfig = {
  maxSections: 30,

  products: {
    defaultLimit: 12,

    maximumLimit: 48,

    minimumLimit: 1,
  },

  columns: {
    desktop: 6,

    tablet: 3,

    mobile: 2,
  },
} as const;

export const PRODUCT_SECTION_HEADINGS: Record<
  ProductSectionType,
  string
> = {
  latest_products: "Latest Products",

  featured_products: "Featured Products",

  best_selling: "Best Selling Products",

  top_rated: "Top Rated Products",

  sale_products: "Special Offers",

  category_products: "Explore Products",

  selected_products: "Recommended Products",
};

export function normalizeInteger(
  value: unknown,

  fallback: number,

  minimum: number,

  maximum: number,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return fallback;
  }

  return Math.min(
    Math.max(
      Math.floor(value),
      minimum,
    ),
    maximum,
  );
}

export function normalizeHomepageColumns(
  columns?: {
    desktop?: number;
    tablet?: number;
    mobile?: number;
  },
) {
  return {
    desktop: normalizeInteger(
      columns?.desktop,
      homepageConfig.columns.desktop,
      1,
      8,
    ),

    tablet: normalizeInteger(
      columns?.tablet,
      homepageConfig.columns.tablet,
      1,
      6,
    ),

    mobile: normalizeInteger(
      columns?.mobile,
      homepageConfig.columns.mobile,
      1,
      4,
    ),
  };
}

export function normalizeProductLimit(
  value: unknown,
): number {
  return normalizeInteger(
    value,

    homepageConfig.products.defaultLimit,

    homepageConfig.products.minimumLimit,

    homepageConfig.products.maximumLimit,
  );
}
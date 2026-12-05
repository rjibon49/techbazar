import "server-only";

import { z } from "zod";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import {
  CACHE_TAGS,
} from "@/lib/cache/tags";

import {
  wooCommerceGet,
} from "./client";

import {
  WooCommerceError,
} from "./errors";

import type {
  WooProductAttributeFilter,
  WooProductStockStatus,
} from "@/types/woocommerce";

// ==========================================
// Price Range Schema
// ==========================================

const priceRangeSchema = z.object({
  min_price:
    z.string().regex(/^\d+$/),

  max_price:
    z.string().regex(/^\d+$/),

  currency_code:
    z.string().min(1).max(10),

  currency_symbol:
    z.string(),

  currency_minor_unit:
    z.number().int().min(0).max(6),

  currency_decimal_separator:
    z.string().default("."),

  currency_thousand_separator:
    z.string().default(","),

  currency_prefix:
    z.string().default(""),

  currency_suffix:
    z.string().default(""),
});

// ==========================================
// Stock Count Schema
// ==========================================

const stockStatusCountSchema =
  z.object({
    status: z.enum([
      "instock",
      "outofstock",
      "onbackorder",
    ]),

    count:
      z.number().int().nonnegative(),
  });

// ==========================================
// Taxonomy and Attribute Count Schema
// ==========================================

const termCountSchema =
  z.object({
    term:
      z.number().int().positive(),

    count:
      z.number().int().nonnegative(),
  });

// ==========================================
// Collection Data Schema
// ==========================================

export const collectionDataSchema =
  z.object({
    price_range:
      priceRangeSchema
        .nullable()
        .optional(),

    stock_status_counts:
      z.array(stockStatusCountSchema)
        .nullable()
        .optional(),

    taxonomy_counts:
      z.array(termCountSchema)
        .nullable()
        .optional(),

    attribute_counts:
      z.array(termCountSchema)
        .nullable()
        .optional(),
  });

export type WooCollectionData =
  z.infer<typeof collectionDataSchema>;

export type WooCollectionPriceRange =
  z.infer<typeof priceRangeSchema>;

export type WooStockStatus =
  z.infer<
    typeof stockStatusCountSchema
  >["status"];

// ==========================================
// Collection Query
// ==========================================

export interface WooCollectionQuery {
  categoryId?: number;
  brandId?: number;
  brandIds?: number[];
  minPrice?: number;
  maxPrice?: number;
  stockStatus?: WooProductStockStatus[];
  onSale?: boolean;
  attributes?: WooProductAttributeFilter[];
  attributeTaxonomies?: string[];
}

// ==========================================
// Validate Minor-Unit Price
// ==========================================

function normalizePrice(
  value?: number,
): string | undefined {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= 1_000_000_000_000
  )
    ? String(value)
    : undefined;
}

// ==========================================
// Retrieve Collection Data
// ==========================================

export async function getProductCollectionData(
  query: WooCollectionQuery = {},
): Promise<WooCollectionData> {
  "use cache";

  cacheLife({
    stale: 60,

    revalidate: 300,

    expire: 600,
  });

  cacheTag(CACHE_TAGS.PRODUCTS);

  cacheTag(CACHE_TAGS.CATEGORIES);

  cacheTag(CACHE_TAGS.BRANDS);

  const categoryId =
    query.categoryId;

  if (
    categoryId !== undefined &&
    (
      !Number.isSafeInteger(categoryId) ||
      categoryId <= 0
    )
  ) {
    throw new WooCommerceError(
      "Invalid collection category ID",
      400,
      "INVALID_COLLECTION_CATEGORY",
    );
  }

  const brandId =
    query.brandId;

  if (
    brandId !== undefined &&
    (
      !Number.isSafeInteger(brandId) ||
      brandId <= 0
    )
  ) {
    throw new WooCommerceError(
      "Invalid collection brand ID",

      400,

      "INVALID_COLLECTION_BRAND",
    );
  }

  const params: Record<
    string,
    string | number | boolean | undefined
  > = {
    category: categoryId,

    catalog_visibility: "catalog",

    calculate_price_range: true,

    calculate_stock_status_counts: true,

    calculate_taxonomy_counts:
      "product_brand",

    min_price:
      normalizePrice(query.minPrice),

    max_price:
      normalizePrice(query.maxPrice),

    on_sale:
      query.onSale
        ? true
        : undefined,
  };

  // ========================================
  // Brand Filters
  // ========================================

  const brands =
  brandId !== undefined
    ? [brandId]
    : [
        ...new Set(
          (query.brandIds ?? [])
            .filter(
              (id) =>
                Number.isSafeInteger(id) &&
                id > 0,
            ),
        ),
      ]
        .sort((a, b) => a - b)
        .slice(0, 20);

if (brands.length > 0) {
  params.brand =
    brands.join(",");

  params.brand_operator =
    "in";
}

  // ========================================
  // Stock Filters
  // ========================================

  const allowedStatuses = [
    "instock",
    "outofstock",
    "onbackorder",
  ] as const;

  const stocks = [
    ...new Set(
      (query.stockStatus ?? [])
        .filter((status) =>
          allowedStatuses.includes(
            status,
          ),
        ),
    ),
  ];

  stocks.forEach(
    (status, index) => {
      params[
        `stock_status[${index}]`
      ] = status;
    },
  );

  // ========================================
  // Active Attribute Filters
  // ========================================

  const attributes =
    (query.attributes ?? [])
      .filter(
        (item) =>
          /^pa_[a-z0-9_-]{1,50}$/.test(
            item.attribute,
          ) &&
          Number.isSafeInteger(
            item.termId,
          ) &&
          item.termId > 0,
      )
      .slice(0, 12);

  attributes.forEach(
    (item, index) => {
      params[
        `attributes[${index}][attribute]`
      ] = item.attribute;

      params[
        `attributes[${index}][term_id]`
      ] = item.termId;

      params[
        `attributes[${index}][operator]`
      ] = "in";
    },
  );

  if (attributes.length) {
    params.attribute_relation =
      "and";
  }

  // ========================================
  // Attribute Count Requests
  // ========================================

  const taxonomies = [
    ...new Set(
      (query.attributeTaxonomies ?? [])
        .filter(
          (taxonomy) =>
            /^pa_[a-z0-9_-]{1,50}$/.test(
              taxonomy,
            ),
        ),
    ),
  ]
    .sort()
    .slice(0, 12);

  taxonomies.forEach(
    (taxonomy, index) => {
      params[
        `calculate_attribute_counts[${index}][taxonomy]`
      ] = taxonomy;

      params[
        `calculate_attribute_counts[${index}][query_type]`
      ] = "or";
    },
  );

  // ========================================
  // WooCommerce Request
  // ========================================

  const response =
    await wooCommerceGet<unknown>(
      "products/collection-data",

      {
        namespace: "store",

        params,
      },
    );

  const parsed =
    collectionDataSchema.safeParse(
      response.data,
    );

  if (!parsed.success) {
    throw new WooCommerceError(
      "Invalid collection data response",
      502,
      "INVALID_COLLECTION_DATA",
    );
  }

  return parsed.data;
}
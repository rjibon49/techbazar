import "server-only";

import { cache } from "react";
import { decode } from "he";

import {
  getBrands,
} from "@/lib/woocommerce/brands";

import {
  getProductCollectionData,
} from "@/lib/woocommerce/collection-data";

import {
  getShopAttributeGroups,
} from "./attributes";

import {
  appendShopFilters,
  parseShopFilters,
} from "./query";

import type {
  ShopFilterData,
  ShopFilterPriceRange,
  ShopFilterStockOption,
  ShopFilterScope,
  ShopActiveFilters,
  ShopAttributeGroup,
} from "./types";

import type {
  ShopSearchParams,
} from "../types";

// ==========================================
// Stock Status Configuration
// ==========================================

const STOCK_OPTIONS = [
  {
    value: "instock",
    label: "In Stock",
  },
  {
    value: "outofstock",
    label: "Out of Stock",
  },
  {
    value: "onbackorder",
    label: "Available on Backorder",
  },
] as const;

// ==========================================
// Validate Optional Scope ID
// ==========================================

function isValidScopeId(
  value?: number,
): boolean {
  return (
    value === undefined ||
    (
      Number.isSafeInteger(value) &&
      value > 0
    )
  );
}

// ==========================================
// Unavailable Filter Data
// ==========================================

function createUnavailableFilterData():
  ShopFilterData {
  return {
    status: "unavailable",

    priceRange: null,

    brands: [],

    stockOptions: [],

    brandCountsAvailable: false,
  };
}

// ==========================================
// Shared Baseline Shop Filter Data
// ==========================================

const retrieveShopFilterData = cache(
  async (
    categoryId?: number,

    brandId?: number,
  ): Promise<ShopFilterData> => {
    if (
      !isValidScopeId(categoryId) ||
      !isValidScopeId(brandId)
    ) {
      return createUnavailableFilterData();
    }

    const isFixedBrand =
      brandId !== undefined;

    // Brand archives do not require
    // alternative brand options.

    const [collection, brandsResponse] =
      await Promise.all([
        getProductCollectionData({
          categoryId,
          brandId,
        }).catch(() => null),

        isFixedBrand
          ? Promise.resolve(null)
          : getBrands({
              page: 1,

              perPage: 100,

              hideEmpty: true,

              order: "asc",

              orderBy: "name",
            }).catch(() => null),
      ]);

    // ======================================
    // Normalize Price Range
    // ======================================

    let priceRange:
      ShopFilterPriceRange | null = null;

    const price =
      collection?.price_range;

    if (price) {
      const minMinor =
        Number(price.min_price);

      const maxMinor =
        Number(price.max_price);

      if (
        Number.isSafeInteger(minMinor) &&
        Number.isSafeInteger(maxMinor) &&
        minMinor >= 0 &&
        maxMinor >= minMinor
      ) {
        priceRange = {
          minMinor,

          maxMinor,

          currency: {
            code:
              price.currency_code,

            symbol:
              price.currency_symbol,

            minorUnit:
              price.currency_minor_unit,

            decimalSeparator:
              price.currency_decimal_separator,

            thousandSeparator:
              price.currency_thousand_separator,

            prefix:
              price.currency_prefix,

            suffix:
              price.currency_suffix,
          },
        };
      }
    }

    // ======================================
    // Normalize Brand Counts
    // ======================================

    const taxonomyCounts =
      collection?.taxonomy_counts;

    const brandCountsAvailable =
      !isFixedBrand &&
      Array.isArray(taxonomyCounts);

    const brandCountMap =
      new Map(
        (taxonomyCounts ?? []).map(
          (item) => [
            item.term,
            item.count,
          ],
        ),
      );

    const seenBrands =
      new Set<number>();

    const brands =
      (brandsResponse?.items ?? [])
        .filter((brand) => {
          if (
            !Number.isSafeInteger(brand.id) ||
            brand.id <= 0 ||
            seenBrands.has(brand.id)
          ) {
            return false;
          }

          seenBrands.add(brand.id);

          return true;
        })
        .map((brand) => ({
          id: brand.id,

          name:
            decode(brand.name).trim(),

          slug:
            brand.slug,

          count:
            brandCountsAvailable
              ? (
                  brandCountMap.get(
                    brand.id,
                  ) ?? 0
                )
              : categoryId === undefined &&
                  brandId === undefined
                ? brand.count
                : null,
        }))
        .filter(
          (brand) =>
            Boolean(brand.name) &&
            (
              brand.count === null ||
              brand.count > 0
            ),
        );

    // ======================================
    // Normalize Stock Counts
    // ======================================

    const stockCounts =
      collection?.stock_status_counts;

    const stockCountsAvailable =
      Array.isArray(stockCounts);

    const stockCountMap =
      new Map(
        (stockCounts ?? []).map(
          (item) => [
            item.status,
            item.count,
          ],
        ),
      );

    const stockOptions:
      ShopFilterStockOption[] =
      STOCK_OPTIONS.map((option) => ({
        value: option.value,

        label: option.label,

        count:
          stockCountsAvailable
            ? (
                stockCountMap.get(
                  option.value,
                ) ?? 0
              )
            : null,
      }));

    // ======================================
    // Determine Baseline Data Status
    // ======================================

    const brandDataReady =
      isFixedBrand ||
      (
        brandsResponse !== null &&
        brandCountsAvailable
      );

    const allDataReady =
      collection !== null &&
      priceRange !== null &&
      stockCountsAvailable &&
      brandDataReady;

    const status: ShopFilterData["status"] =
      !collection && !brandsResponse
        ? "unavailable"
        : allDataReady
          ? "ready"
          : "partial";

    return {
      status,

      priceRange,

      brands:
        isFixedBrand
          ? []
          : brands,

      stockOptions,

      brandCountsAvailable,
    };
  },
);

// ==========================================
// Public Baseline Filter Service
// ==========================================

export async function getShopFilterData(
  scope: ShopFilterScope = {},
): Promise<ShopFilterData> {
  const {
    categoryId,
    brandId,
  } = scope;

  if (
    !isValidScopeId(categoryId) ||
    !isValidScopeId(brandId)
  ) {
    return createUnavailableFilterData();
  }

  return retrieveShopFilterData(
    categoryId,
    brandId,
  );
}

// ==========================================
// Collection-Aware Filter Result
// ==========================================

export interface CollectionAwareFilterResult {
  data: ShopFilterData;

  attributeGroups: ShopAttributeGroup[];

  dynamicCountsAvailable: boolean;
}

// ==========================================
// Internal Collection-Aware Filter Service
// ==========================================

async function retrieveCollectionAwareFilters(
  scope: ShopFilterScope = {},

  filters?: ShopActiveFilters,
): Promise<CollectionAwareFilterResult> {
  if (
    !isValidScopeId(scope.categoryId) ||
    !isValidScopeId(scope.brandId)
  ) {
    return {
      data:
        createUnavailableFilterData(),

      attributeGroups: [],

      dynamicCountsAvailable: false,
    };
  }

  const isFixedBrand =
    scope.brandId !== undefined;

  // ========================================
  // Retrieve Baseline Filter Metadata
  // ========================================

  const [baseline, globalGroups] =
    await Promise.all([
      getShopFilterData(scope),

      getShopAttributeGroups()
        .catch(() => []),
    ]);

  // ========================================
  // Retrieve Filtered Collection Data
  // ========================================

  const collection =
    await getProductCollectionData({
      categoryId:
        scope.categoryId,

      brandId:
        scope.brandId,

      brandIds:
        isFixedBrand
          ? undefined
          : filters?.brandIds,

      minPrice:
        filters?.minPrice,

      maxPrice:
        filters?.maxPrice,

      stockStatus:
        filters?.stockStatuses,

      onSale:
        filters?.onSale,

      attributes:
        filters?.attributes.map(
          (item) => ({
            attribute:
              item.taxonomy,

            termId:
              item.termId,
          }),
        ),

      attributeTaxonomies:
        globalGroups.map(
          (group) =>
            group.taxonomy,
        ),
    }).catch(() => null);

  // ========================================
  // Fallback to Baseline Metadata
  // ========================================

  if (!collection) {
    return {
      data: baseline,

      attributeGroups:
        globalGroups,

      dynamicCountsAvailable:
        false,
    };
  }

  // ========================================
  // Dynamic Brand Counts
  // ========================================

  const hasBrandCounts =
    !isFixedBrand &&
    Array.isArray(
      collection.taxonomy_counts,
    );

  const brandCountMap =
    new Map(
      (
        collection.taxonomy_counts ??
        []
      ).map(
        (item) => [
          item.term,
          item.count,
        ],
      ),
    );

  const brands =
    isFixedBrand
      ? []
      : baseline.brands.map(
          (brand) => ({
            ...brand,

            count:
              hasBrandCounts
                ? (
                    brandCountMap.get(
                      brand.id,
                    ) ?? 0
                  )
                : brand.count,
          }),
        );

  // ========================================
  // Dynamic Stock Counts
  // ========================================

  const hasStockCounts =
    Array.isArray(
      collection.stock_status_counts,
    );

  const stockCountMap =
    new Map(
      (
        collection.stock_status_counts ??
        []
      ).map(
        (item) => [
          item.status,
          item.count,
        ],
      ),
    );

  const stockOptions =
    STOCK_OPTIONS.map((option) => {
      const baselineOption =
        baseline.stockOptions.find(
          (item) =>
            item.value === option.value,
        );

      return {
        value:
          option.value,

        label:
          option.label,

        count:
          hasStockCounts
            ? (
                stockCountMap.get(
                  option.value,
                ) ?? 0
              )
            : baselineOption?.count ??
              null,
      };
    });

  // ========================================
  // Dynamic Attribute Counts
  // ========================================

  const hasAttributeCounts =
    Array.isArray(
      collection.attribute_counts,
    );

  const attributeCountMap =
    new Map(
      (
        collection.attribute_counts ??
        []
      ).map(
        (item) => [
          item.term,
          item.count,
        ],
      ),
    );

  const attributeGroups:
    ShopAttributeGroup[] =
    globalGroups
      .map((group) => {
        const selected =
          filters?.attributes.find(
            (item) =>
              item.taxonomy ===
              group.taxonomy,
          );

        const terms =
          group.terms.map(
            (term) => ({
              ...term,

              count:
                hasAttributeCounts
                  ? (
                      attributeCountMap.get(
                        term.id,
                      ) ?? 0
                    )
                  : null,
            }),
          );

        const hasMatchingTerms =
          terms.some(
            (term) =>
              term.count === null ||
              term.count > 0,
          ) || Boolean(selected);

        return {
          ...group,

          terms,

          hasMatchingTerms,
        };
      })
      .filter(
        (group) =>
          group.hasMatchingTerms,
      )
      .map((group) => ({
        id: group.id,

        name: group.name,

        taxonomy: group.taxonomy,

        terms: group.terms,
      }));

  // ========================================
  // Return Collection-Aware Filter Data
  // ========================================

  return {
    data: {
      ...baseline,

      status:
        baseline.status === "unavailable"
          ? "partial"
          : baseline.status,

      brands,

      stockOptions,

      brandCountsAvailable:
        isFixedBrand
          ? false
          : (
              hasBrandCounts ||
              baseline.brandCountsAvailable
            ),
    },

    attributeGroups,

    dynamicCountsAvailable:
      hasBrandCounts ||
      hasStockCounts ||
      hasAttributeCounts,
  };
}

// ==========================================
// Request-Memoized Collection Data
// ==========================================

const getMemoizedCollectionFilters = cache(
  async (
    filterKey: string,

    categoryId?: number,

    brandId?: number,
  ): Promise<CollectionAwareFilterResult> => {
    const params: ShopSearchParams =
      {};

    new URLSearchParams(
      filterKey,
    ).forEach(
      (value, key) => {
        params[key] = value;
      },
    );

    const filters =
      parseShopFilters(params);

    // Prevent redundant brand filters
    // inside fixed brand archives.

    if (brandId !== undefined) {
      filters.brandIds = [];
    }

    return retrieveCollectionAwareFilters(
      {
        categoryId,
        brandId,
      },

      filters,
    );
  },
);

// ==========================================
// Public Collection Filter Service
// ==========================================

export function getCollectionAwareFilters(
  scope: ShopFilterScope = {},

  filters?: ShopActiveFilters,
): Promise<CollectionAwareFilterResult> {
  const params =
    new URLSearchParams();

  const effectiveFilters =
    scope.brandId !== undefined &&
    filters
      ? {
          ...filters,

          brandIds: [],
        }
      : filters;

  appendShopFilters(
    params,
    effectiveFilters,
  );

  params.sort();

  return getMemoizedCollectionFilters(
    params.toString(),

    scope.categoryId,

    scope.brandId,
  );
}
import "server-only";

import { decode } from "he";

import {
  getProducts,
} from "@/lib/woocommerce/products";

import {
  getCategories,
} from "@/lib/woocommerce/categories";

import {
  WooCommerceError,
} from "@/lib/woocommerce/errors";

import {
  SHOP_CONFIG,
} from "./config";

import {
  normalizeShopPage,
  normalizeShopPageSize,
} from "./query";

import type {
  ShopQuery,
  ShopProductResult,
  ShopCategoryResult,
} from "./types";

import {
  createEmptyShopFilters,
} from "./filters/query";

import {
  getShopSortParameters,
} from "./sorting";

export interface ShopListingScope {
  categoryId?: number;
  brandId?: number;
}

// ==========================================
// Normalize Pagination Metadata
// ==========================================

function normalizeCount(
  value: number | null | undefined,
): number | null {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0
  )
    ? value
    : null;
}

// ==========================================
// Retrieve Shop Products
// ==========================================

export async function getShopProducts(
  query: ShopQuery = {
    page: SHOP_CONFIG.defaultPage,
    perPage: SHOP_CONFIG.defaultPageSize,
  },

  scope: ShopListingScope = {},
): Promise<ShopProductResult> {
  const page = normalizeShopPage(
    String(query.page),
  );

  const perPage = normalizeShopPageSize(
    String(query.perPage),
  );

  const emptyResult = {
    products: [],

    total: null,

    totalPages: null,

    page,

    perPage,

    hasPreviousPage: page > 1,

    hasNextPage: false,

    startIndex: 0,

    endIndex: 0,
  };

  try {
    const categoryId =
      scope.categoryId;

    if (
      categoryId !== undefined &&
      (
        !Number.isSafeInteger(categoryId) ||
        categoryId <= 0
      )
    ) {
      return {
        ...emptyResult,

        status: "unavailable",
      };
    }

    const brandId =
      scope.brandId;

    if (
      brandId !== undefined &&
      (
        !Number.isSafeInteger(brandId) ||
        brandId <= 0
      )
    ) {
      return {
        ...emptyResult,

        status: "unavailable",
      };
    }

    const filters =
      query.filters ??
      createEmptyShopFilters();

    const sorting =
      getShopSortParameters(
        query.sort,
    );

    const response = await getProducts({
      page,

      perPage,

      category: categoryId,

      brand:
        brandId !== undefined
          ? brandId
          : filters.brandIds.length
            ? filters.brandIds.join(",")
            : undefined,

      minPrice:
        filters.minPrice,

      maxPrice:
        filters.maxPrice,

      stockStatus:
        filters.stockStatuses.length
          ? filters.stockStatuses
          : undefined,

      onSale:
        filters.onSale
          ? true
          : undefined,

      attributes:
        filters.attributes.length
          ? filters.attributes.map(
              (attribute) => ({
                attribute:
                  attribute.taxonomy,

                termId:
                  attribute.termId,
              }),
            )
          : undefined,

      order: sorting.order,

      orderBy: sorting.orderBy,

      catalogVisibility: "catalog",
    });

    const seen = new Set<number>();

    const products = response.items.filter(
      (product) => {
        if (
          !Number.isSafeInteger(product.id) ||
          product.id <= 0 ||
          seen.has(product.id)
        ) {
          return false;
        }

        seen.add(product.id);

        return true;
      },
    );

    // ======================================
    // Pagination Headers
    // ======================================

    const total =
      normalizeCount(response.total);

    const reportedTotalPages =
      normalizeCount(
        response.totalPages,
      );

    const totalPages =
      reportedTotalPages ??
      (
        total !== null
          ? Math.ceil(total / perPage)
          : null
      );

    // ======================================
    // Requested Page Outside Catalog
    // ======================================

    if (
      page > 1 &&
      totalPages !== null &&
      page > totalPages
    ) {
      return {
        ...emptyResult,

        status: "out_of_range",

        total,

        totalPages,
      };
    }

    // ======================================
    // Empty Product Listing
    // ======================================

    if (products.length === 0) {
      return {
        ...emptyResult,

        status:
          page > 1
            ? "out_of_range"
            : "empty",

        total,

        totalPages,
      };
    }

    // ======================================
    // Product Position Range
    // ======================================

    const startIndex =
      (page - 1) * perPage + 1;

    const endIndex =
      (page - 1) * perPage +
      products.length;

    const hasNextPage =
      page < SHOP_CONFIG.maxPage &&
      (
        totalPages !== null
          ? page < totalPages
          : response.items.length === perPage
      );

    return {
      status: "ready",

      products,

      total,

      totalPages,

      page,

      perPage,

      hasPreviousPage: page > 1,

      hasNextPage,

      startIndex,

      endIndex,
    };
  } catch (error) {
    // A known invalid page response should
    // not be treated as a general outage.

    if (
      page > 1 &&
      error instanceof WooCommerceError
    ) {
      const details = error as Error & {
        code?: string;
      };

      const invalidPageCodes = [
        "rest_post_invalid_page_number",
        "woocommerce_rest_invalid_page_number",
        "woocommerce_store_api_invalid_page_number",
      ];

      if (
        details.code &&
        invalidPageCodes.includes(
          details.code,
        )
      ) {
        return {
          ...emptyResult,

          status: "out_of_range",
        };
      }
    }

    return {
      ...emptyResult,

      status: "unavailable",
    };
  }
}

// ==========================================
// Retrieve Shop Categories
// ==========================================

export async function getShopCategories():
  Promise<ShopCategoryResult> {
  try {
    const response = await getCategories({
      page: 1,

      perPage: SHOP_CONFIG.categoryLimit,

      parent: 0,

      hideEmpty: true,
    });

    const categories = response.items
      .filter(
        (category) =>
          Number.isSafeInteger(category.id) &&
          category.id > 0 &&
          Boolean(category.slug),
      )
      .map((category) => ({
        id: category.id,

        name: decode(category.name).trim(),

        slug: category.slug,

        count: Math.max(
          category.count ?? 0,
          0,
        ),

        parent: category.parent ?? 0,

        href:
          `/product-category/${encodeURIComponent(
            category.slug,
          )}/`,
      }));

    return {
      status:
        categories.length > 0
          ? "ready"
          : "empty",

      categories,
    };
  } catch {
    return {
      status: "unavailable",

      categories: [],
    };
  }
}
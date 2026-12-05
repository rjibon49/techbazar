import "server-only";

import { cache } from "react";

import {
  getShopProducts,
} from "./service";

import {
  buildShopUrl,
  parseShopQuery,
} from "./query";

import type {
  ShopQuery,
  ShopSearchParams,
  ShopProductResult,
} from "./types";

import {
  validateShopQuery,
} from "./filters/validate";

// ==========================================
// Request-Level Product Memoization
// ==========================================

const retrieveProducts = cache(
  async (
    queryKey: string,

    categoryId?: number,

    brandId?: number,
  ): Promise<ShopProductResult> => {
    const url = new URL(
      queryKey,
      "https://internal.invalid",
    );

    const params: ShopSearchParams =
      {};

    url.searchParams.forEach(
      (value, key) => {
        params[key] = value;
      },
    );

    const query =
      parseShopQuery(params);

    return getShopProducts(
      query,

      {
        categoryId,

        brandId,
      },
    );
  },
);

// ==========================================
// Public Request Data Service
// ==========================================

export function getShopRequestProducts(
  query: ShopQuery,

  scope: {
    categoryId?: number;

    brandId?: number;
  } = {},
): Promise<ShopProductResult> {
  const queryKey =
    buildShopUrl(
      query,
      "/shop",
    );

  return retrieveProducts(
    queryKey,

    scope.categoryId,

    scope.brandId,
  );
}

// ==========================================
// Shared Validated Archive Query
// ==========================================

const resolveValidatedQuery = cache(
  async (
    queryKey: string,
  ): Promise<ShopQuery> => {
    const url = new URL(
      queryKey,
      "https://internal.invalid",
    );

    const params: ShopSearchParams =
      {};

    url.searchParams.forEach(
      (value, key) => {
        params[key] = value;
      },
    );

    return validateShopQuery(
      parseShopQuery(params),
    );
  },
);

export function getValidatedShopQuery(
  query: ShopQuery,
): Promise<ShopQuery> {
  return resolveValidatedQuery(
    buildShopUrl(
      query,
      "/shop",
    ),
  );
}
import {
  SHOP_CONFIG,
  SHOP_PAGE_SIZES,
  type ShopPageSize,
} from "./config";

import {
  parseShopFilters,
  appendShopFilters,
} from "./filters/query";

import {
  DEFAULT_SHOP_SORT,
  normalizeShopSort,
} from "./sorting";

import type {
  ShopQuery,
  ShopSearchParams,
} from "./types";

// ==========================================
// Read Single Query Value
// ==========================================

function getSingleValue(
  value: string | string[] | undefined,
): string | undefined {
  return typeof value === "string"
    ? value
    : undefined;
}

// ==========================================
// Parse Positive Integer
// ==========================================

function parsePositiveInteger(
  value: string | undefined,
): number | null {
  if (
    !value ||
    !/^[0-9]{1,10}$/.test(value)
  ) {
    return null;
  }

  const number = Number(value);

  return (
    Number.isSafeInteger(number) &&
    number > 0
  )
    ? number
    : null;
}

// ==========================================
// Normalize Page Number
// ==========================================

export function normalizeShopPage(
  value: string | undefined,
): number {
  const page =
    parsePositiveInteger(value);

  if (
    page === null ||
    page > SHOP_CONFIG.maxPage
  ) {
    return SHOP_CONFIG.defaultPage;
  }

  return page;
}

// ==========================================
// Normalize Page Size
// ==========================================

export function normalizeShopPageSize(
  value: string | undefined,
): ShopPageSize {
  const perPage =
    parsePositiveInteger(value);

  return (
    SHOP_PAGE_SIZES.find(
      (size) => size === perPage,
    ) ??
    SHOP_CONFIG.defaultPageSize
  );
}

// ==========================================
// Parse Shop Query
// ==========================================

export function parseShopQuery(
  searchParams: ShopSearchParams = {},
): ShopQuery {
  return {
    page: normalizeShopPage(
      getSingleValue(
        searchParams.page,
      ),
    ),

    perPage: normalizeShopPageSize(
      getSingleValue(
        searchParams.per_page,
      ),
    ),

    sort: normalizeShopSort(
      getSingleValue(
        searchParams.sort,
      ),
    ),

    filters:
      parseShopFilters(searchParams),
  };
}

// ==========================================
// Build Normalized Shop URL
// ==========================================

export function buildShopUrl(
  query: ShopQuery,

  basePath: string = SHOP_CONFIG.path,
): string {
  const params =
    new URLSearchParams();

  const page = normalizeShopPage(
    String(query.page),
  );

  const perPage =
    normalizeShopPageSize(
      String(query.perPage),
    );

  const sort =
    normalizeShopSort(
      query.sort,
    );

  if (
    page !== SHOP_CONFIG.defaultPage
  ) {
    params.set(
      "page",
      String(page),
    );
  }

  if (
    perPage !==
    SHOP_CONFIG.defaultPageSize
  ) {
    params.set(
      "per_page",
      String(perPage),
    );
  }

  if (sort !== DEFAULT_SHOP_SORT) {
    params.set("sort", sort);
  }

  appendShopFilters(
    params,
    query.filters,
  );

  params.sort();

  const queryString =
    params.toString();

  return queryString
    ? `${basePath}?${queryString}`
    : basePath;
}
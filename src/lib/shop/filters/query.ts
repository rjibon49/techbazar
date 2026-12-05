import type {
  ShopSearchParams,
} from "../types";

import type {
  ShopActiveFilters,
  ShopStockStatus,
  ShopSelectedAttribute,
} from "./types";

// ==========================================
// Limits
// ==========================================

const MAX_BRANDS = 20;

const MAX_ATTRIBUTES = 12;

const MAX_MINOR_PRICE =
  1_000_000_000_000;

// ==========================================
// Empty Filters
// ==========================================

export function createEmptyShopFilters():
  ShopActiveFilters {
  return {
    brandIds: [],

    stockStatuses: [],

    onSale: false,

    attributes: [],
  };
}

// ==========================================
// Read Single Parameter
// ==========================================

function readSingle(
  value: string | string[] | undefined,
): string | undefined {
  return typeof value === "string"
    ? value
    : undefined;
}

// ==========================================
// Parse Price
// ==========================================

function parsePrice(
  value: string | undefined,
): number | undefined {
  if (
    value === undefined ||
    !/^\d{1,13}$/.test(value)
  ) {
    return undefined;
  }

  const price = Number(value);

  return (
    Number.isSafeInteger(price) &&
    price >= 0 &&
    price <= MAX_MINOR_PRICE
  )
    ? price
    : undefined;
}

// ==========================================
// Parse Positive IDs
// ==========================================

function parseIds(
  value: string | undefined,

  limit: number,
): number[] {
  if (!value || value.length > 500) {
    return [];
  }

  return [
    ...new Set(
      value
        .split(",")
        .filter((item) =>
          /^\d{1,15}$/.test(item),
        )
        .map(Number)
        .filter(
          (id) =>
            Number.isSafeInteger(id) &&
            id > 0,
        ),
    ),
  ]
    .sort((a, b) => a - b)
    .slice(0, limit);
}

// ==========================================
// Parse Stock Status
// ==========================================

function parseStockStatuses(
  value: string | undefined,
): ShopStockStatus[] {
  const allowed: ShopStockStatus[] = [
    "instock",
    "outofstock",
    "onbackorder",
  ];

  if (!value || value.length > 100) {
    return [];
  }

  const selected =
    new Set(value.split(","));

  return allowed.filter(
    (status) => selected.has(status),
  );
}

// ==========================================
// Parse Attribute Filters
// ==========================================

function parseAttributes(
  params: ShopSearchParams,
): ShopSelectedAttribute[] {
  const attributes:
    ShopSelectedAttribute[] = [];

  for (
    const key of Object.keys(params).sort()
  ) {
    if (
      !/^attr_pa_[a-z0-9_-]{1,50}$/.test(key)
    ) {
      continue;
    }

    const ids = parseIds(
      readSingle(params[key]),

      1,
    );

    if (!ids.length) {
      continue;
    }

    attributes.push({
      taxonomy: key.slice(5),

      termId: ids[0],
    });

    if (
      attributes.length >= MAX_ATTRIBUTES
    ) {
      break;
    }
  }

  return attributes;
}

// ==========================================
// Parse Active Filters
// ==========================================

export function parseShopFilters(
  params: ShopSearchParams,
): ShopActiveFilters {
  let minPrice = parsePrice(
    readSingle(params.min_price),
  );

  let maxPrice = parsePrice(
    readSingle(params.max_price),
  );

  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    minPrice > maxPrice
  ) {
    minPrice = undefined;

    maxPrice = undefined;
  }

  return {
    minPrice,

    maxPrice,

    brandIds: parseIds(
      readSingle(params.brand),

      MAX_BRANDS,
    ),

    stockStatuses: parseStockStatuses(
      readSingle(params.stock),
    ),

    onSale:
      readSingle(params.on_sale) === "1",

    attributes: parseAttributes(params),
  };
}

// ==========================================
// Append Validated Filters to URL
// ==========================================

export function appendShopFilters(
  params: URLSearchParams,

  filters?: ShopActiveFilters,
): void {
  if (!filters) {
    return;
  }

  if (filters.minPrice !== undefined) {
    params.set(
      "min_price",
      String(filters.minPrice),
    );
  }

  if (filters.maxPrice !== undefined) {
    params.set(
      "max_price",
      String(filters.maxPrice),
    );
  }

  if (filters.brandIds.length) {
    params.set(
      "brand",

      [...new Set(filters.brandIds)]
        .sort((a, b) => a - b)
        .join(","),
    );
  }

  if (filters.stockStatuses.length) {
    params.set(
      "stock",
      filters.stockStatuses.join(","),
    );
  }

  if (filters.onSale) {
    params.set("on_sale", "1");
  }

  const attributes = [
    ...filters.attributes,
    ].sort((a, b) =>
    a.taxonomy.localeCompare(
        b.taxonomy,
    ),
    );

    for (const attribute of attributes) {
    if (
        !/^pa_[a-z0-9_-]{1,50}$/.test(
        attribute.taxonomy,
        ) ||
        !Number.isSafeInteger(
        attribute.termId,
        ) ||
        attribute.termId <= 0
    ) {
        continue;
    }

    params.set(
        `attr_${attribute.taxonomy}`,

        String(attribute.termId),
    );
    }
}

// ==========================================
// Count Active Filters
// ==========================================

export function countShopFilters(
  filters?: ShopActiveFilters,
): number {
  if (!filters) {
    return 0;
  }

  return (
    Number(filters.minPrice !== undefined) +

    Number(filters.maxPrice !== undefined) +

    filters.brandIds.length +

    filters.stockStatuses.length +

    Number(filters.onSale) +

    filters.attributes.length
  );
}
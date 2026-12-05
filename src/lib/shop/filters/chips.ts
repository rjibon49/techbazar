import {
  buildShopUrl,
} from "../query";

import {
  createEmptyShopFilters,
} from "./query";

import {
  formatFilterPrice,
} from "./currency";

import type {
  ShopQuery,
} from "../types";

import type {
  ShopFilterData,
  ShopAttributeGroup,
  ShopActiveFilters,
  ShopStockStatus,
} from "./types";

export interface ShopFilterChip {
  key: string;

  label: string;

  href: string;
}

const STOCK_LABELS: Record<
  ShopStockStatus,
  string
> = {
  instock: "In Stock",

  outofstock: "Out of Stock",

  onbackorder: "Backorder",
};

// ==========================================
// Build Individual Active Filter Chips
// ==========================================

export function buildShopFilterChips(
  query: ShopQuery,

  basePath: string,

  data: ShopFilterData | null,

  attributeGroups: ShopAttributeGroup[],
): ShopFilterChip[] {
  const filters =
    query.filters ??
    createEmptyShopFilters();

  const chips: ShopFilterChip[] = [];

  function removeFilter(
    changes: Partial<ShopActiveFilters>,
  ): string {
    return buildShopUrl(
      {
        ...query,

        page: 1,

        filters: {
          ...filters,

          ...changes,
        },
      },

      basePath,
    );
  }

  function priceLabel(
    value: number,
  ): string {
    const currency =
      data?.priceRange?.currency;

    return currency
      ? formatFilterPrice(
          value,
          currency,
        )
      : `${value} minor units`;
  }

  // ========================================
  // Price Chips
  // ========================================

  if (filters.minPrice !== undefined) {
    chips.push({
      key: "min-price",

      label:
        `Min: ${priceLabel(filters.minPrice)}`,

      href: removeFilter({
        minPrice: undefined,
      }),
    });
  }

  if (filters.maxPrice !== undefined) {
    chips.push({
      key: "max-price",

      label:
        `Max: ${priceLabel(filters.maxPrice)}`,

      href: removeFilter({
        maxPrice: undefined,
      }),
    });
  }

  // ========================================
  // Brand Chips
  // ========================================

  for (const id of filters.brandIds) {
    const brand =
      data?.brands.find(
        (item) => item.id === id,
      );

    chips.push({
      key: `brand-${id}`,

      label:
        brand?.name ??
        `Brand #${id}`,

      href: removeFilter({
        brandIds:
          filters.brandIds.filter(
            (value) => value !== id,
          ),
      }),
    });
  }

  // ========================================
  // Stock Chips
  // ========================================

  for (
    const status of filters.stockStatuses
  ) {
    chips.push({
      key: `stock-${status}`,

      label: STOCK_LABELS[status],

      href: removeFilter({
        stockStatuses:
          filters.stockStatuses.filter(
            (value) => value !== status,
          ),
      }),
    });
  }

  // ========================================
  // Sale Chip
  // ========================================

  if (filters.onSale) {
    chips.push({
      key: "on-sale",

      label: "On Sale",

      href: removeFilter({
        onSale: false,
      }),
    });
  }

  // ========================================
  // Attribute Chips
  // ========================================

  for (
    const attribute of filters.attributes
  ) {
    const group =
      attributeGroups.find(
        (item) =>
          item.taxonomy ===
          attribute.taxonomy,
      );

    const term =
      group?.terms.find(
        (item) =>
          item.id === attribute.termId,
      );

    const groupName =
      group?.name ??
      attribute.taxonomy
        .replace(/^pa_/, "")
        .replace(/[_-]/g, " ");

    chips.push({
      key:
        `attribute-${attribute.taxonomy}`,

      label:
        `${groupName}: ${
          term?.name ??
          `#${attribute.termId}`
        }`,

      href: removeFilter({
        attributes:
          filters.attributes.filter(
            (item) =>
              item.taxonomy !==
              attribute.taxonomy,
          ),
      }),
    });
  }

  return chips;
}
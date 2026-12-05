import type {
  WooProductOrderBy,
  WooSortOrder,
} from "@/types/woocommerce";

// ==========================================
// Supported Shop Sorting Options
// ==========================================

export const SHOP_SORT_OPTIONS = [
  {
    value: "latest",
    label: "Latest Products",
    orderBy: "date",
    order: "desc",
  },
  {
    value: "oldest",
    label: "Oldest Products",
    orderBy: "date",
    order: "asc",
  },
  {
    value: "price_asc",
    label: "Price: Low to High",
    orderBy: "price",
    order: "asc",
  },
  {
    value: "price_desc",
    label: "Price: High to Low",
    orderBy: "price",
    order: "desc",
  },
  {
    value: "popularity",
    label: "Popularity",
    orderBy: "popularity",
    order: "desc",
  },
  {
    value: "rating",
    label: "Top Rated",
    orderBy: "rating",
    order: "desc",
  },
  {
    value: "name_asc",
    label: "Name: A to Z",
    orderBy: "title",
    order: "asc",
  },
  {
    value: "name_desc",
    label: "Name: Z to A",
    orderBy: "title",
    order: "desc",
  },
] as const;

export type ShopSort =
  (typeof SHOP_SORT_OPTIONS)[number]["value"];

export const DEFAULT_SHOP_SORT: ShopSort =
  "latest";

// ==========================================
// Validate Sorting Option
// ==========================================

export function normalizeShopSort(
  value: unknown,
): ShopSort {
  const option =
    SHOP_SORT_OPTIONS.find(
      (item) => item.value === value,
    );

  return (
    option?.value ??
    DEFAULT_SHOP_SORT
  );
}

// ==========================================
// Resolve WooCommerce Sorting Parameters
// ==========================================

export function getShopSortParameters(
  value?: ShopSort,
): {
  orderBy: WooProductOrderBy;
  order: WooSortOrder;
} {
  const sort =
    normalizeShopSort(value);

  const option =
    SHOP_SORT_OPTIONS.find(
      (item) => item.value === sort,
    ) ?? SHOP_SORT_OPTIONS[0];

  return {
    orderBy: option.orderBy,

    order: option.order,
  };
}
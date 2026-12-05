export const SHOP_CONFIG = {
  path: "/shop",

  defaultPage: 1,

  defaultPageSize: 24,

  maxPageSize: 48,

  maxPage: 500,

  sidebarWidth: 260,

  categoryLimit: 30,

  paginationSiblingCount: 1,

  columns: {
    desktop: 3,
    tablet: 3,
    mobile: 2,
  },

  defaultSort: "latest",
} as const;

export const SHOP_PAGE_SIZES = [
  12,
  24,
  36,
  48,
] as const;

export type ShopPageSize =
  (typeof SHOP_PAGE_SIZES)[number];
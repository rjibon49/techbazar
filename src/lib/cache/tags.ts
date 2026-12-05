export const CACHE_TAGS = {
  PRODUCTS: "techbazar:products",

  CATEGORIES: "techbazar:categories",

  BRANDS: "techbazar:brands",

  SETTINGS: "techbazar:settings",

  MENUS: "techbazar:menus",

  BANNERS: "techbazar:banners",

  HOMEPAGE: "techbazar:homepage",

  FOOTER: "techbazar:footer",
} as const;

export type CacheTag =
  (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

export const ALL_CACHE_TAGS: CacheTag[] =
  Object.values(CACHE_TAGS);
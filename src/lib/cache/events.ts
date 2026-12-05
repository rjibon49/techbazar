import {
  CACHE_TAGS,
  ALL_CACHE_TAGS,
  type CacheTag,
} from "./tags";

export const WEBHOOK_EVENTS = [
  "product.updated",
  "product.deleted",
  "stock.updated",
  "category.updated",
  "brand.updated",
  "settings.updated",
  "menus.updated",
  "banners.updated",
  "homepage.updated",
  "footer.updated",
  "cache.purge_all",
] as const;

export type WebhookEvent =
  (typeof WEBHOOK_EVENTS)[number];

export const EVENT_CACHE_TAGS: Record<
  WebhookEvent,
  CacheTag[]
> = {
  "product.updated": [
    CACHE_TAGS.PRODUCTS,
    CACHE_TAGS.HOMEPAGE,
  ],

  "product.deleted": [
    CACHE_TAGS.PRODUCTS,
    CACHE_TAGS.CATEGORIES,
    CACHE_TAGS.HOMEPAGE,
  ],

  "stock.updated": [
    CACHE_TAGS.PRODUCTS,
    CACHE_TAGS.HOMEPAGE,
  ],

  "category.updated": [
    CACHE_TAGS.CATEGORIES,
    CACHE_TAGS.PRODUCTS,
    CACHE_TAGS.MENUS,
    CACHE_TAGS.HOMEPAGE,
    CACHE_TAGS.FOOTER,
  ],

  "brand.updated": [
    CACHE_TAGS.BRANDS,
    CACHE_TAGS.PRODUCTS,
    CACHE_TAGS.HOMEPAGE,
  ],

  "settings.updated": [
    CACHE_TAGS.SETTINGS,
    CACHE_TAGS.FOOTER,
  ],

  "menus.updated": [
    CACHE_TAGS.MENUS,
    CACHE_TAGS.FOOTER,
  ],

  "banners.updated": [
    CACHE_TAGS.BANNERS,
    CACHE_TAGS.HOMEPAGE,
  ],

  "homepage.updated": [
    CACHE_TAGS.HOMEPAGE,
  ],

  "footer.updated": [
    CACHE_TAGS.FOOTER,
  ],

  "cache.purge_all": ALL_CACHE_TAGS,
};
import type {
  getHomepageSafe,
} from "@/lib/wordpress/homepage";

export type HomepageData = Awaited<
  ReturnType<typeof getHomepageSafe>
>;

export type HomepageSection =
  HomepageData["sections"][number];

export type HomepageSectionType =
  HomepageSection["type"];

// ==========================================
// Product Section Types
// ==========================================

export const PRODUCT_SECTION_TYPES = [
  "latest_products",
  "featured_products",
  "best_selling",
  "top_rated",
  "sale_products",
  "category_products",
  "selected_products",
] as const;

export type ProductSectionType =
  (typeof PRODUCT_SECTION_TYPES)[number];

export function isProductSection(
  type: HomepageSectionType,
): type is ProductSectionType {
  return PRODUCT_SECTION_TYPES.some(
    (item) => item === type,
  );
}

// ==========================================
// Banner Section Types
// ==========================================

export const BANNER_SECTION_TYPES = [
  "hero",
  "banners",
] as const;

export type BannerSectionType =
  (typeof BANNER_SECTION_TYPES)[number];

export function isBannerSection(
  type: HomepageSectionType,
): type is BannerSectionType {
  return BANNER_SECTION_TYPES.some(
    (item) => item === type,
  );
}

// ==========================================
// Category Section
// ==========================================

export function isCategorySection(
  type: HomepageSectionType,
): type is "categories" {
  return type === "categories";
}

// ==========================================
// Brand Section
// ==========================================

export function isBrandSection(
  type: HomepageSectionType,
): type is "brands" {
  return type === "brands";
}

// ==========================================
// Supported Homepage Renderers
// ==========================================

export function isImplementedHomepageSection(
  type: HomepageSectionType,
): boolean {
  return (
    isProductSection(type) ||

    isBannerSection(type) ||

    isCategorySection(type) ||

    isBrandSection(type)
  );
}
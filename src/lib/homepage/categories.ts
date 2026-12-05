import "server-only";

import {
  getCategories,
} from "@/lib/woocommerce/categories";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import {
  getSafeProductImage,
} from "@/lib/product/images";

import {
  findHomepageCategoriesByIds,
} from "./category-catalog";

import {
  normalizeInteger,
} from "./config";

import type {
  HomepageSection,
} from "./types";

import type {
  WooCategory,
} from "@/types/woocommerce";

// ==========================================
// Homepage Category Type
// ==========================================

export interface HomepageCategory {
  id: number;

  name: string;

  slug: string;

  parent: number;

  count: number;

  href: string;

  image: string | null;

  imageAlt: string;
}

// ==========================================
// Category Image Normalization
// ==========================================

function normalizeCategoryImage(
  image: unknown,
): {
  src: string | null;

  alt: string;
} {
  if (
    !image ||
    typeof image !== "object"
  ) {
    return {
      src: null,
      alt: "",
    };
  }

  const source =
    "src" in image &&
    typeof image.src === "string"
      ? image.src
      : "url" in image &&
          typeof image.url === "string"
        ? image.url
        : null;

  const alt =
    "alt" in image &&
    typeof image.alt === "string"
      ? image.alt
      : "";

  return {
    src: getSafeProductImage(source),

    alt,
  };
}

// ==========================================
// Category Normalization
// ==========================================

function normalizeCategory(
  category: WooCategory,
): HomepageCategory {
  const image =
    normalizeCategoryImage(
      category.image,
    );

  const permalink =
    normalizeNavigationLink(
      category.permalink,
    );

  const href =
    permalink?.startsWith("/") &&
    !permalink.startsWith("//")
      ? permalink
      : `/product-category/${encodeURIComponent(
          category.slug,
        )}/`;

  return {
    id: category.id,

    name: category.name,

    slug: category.slug,

    parent: category.parent ?? 0,

    count: Number.isSafeInteger(
      category.count,
    )
      ? Math.max(category.count, 0)
      : 0,

    href,

    image: image.src,

    imageAlt:
      image.alt || category.name,
  };
}

// ==========================================
// Homepage Category Section Service
// ==========================================

export async function getHomepageSectionCategories(
  section: HomepageSection,
): Promise<HomepageCategory[]> {
  if (section.type !== "categories") {
    return [];
  }

  const limit = normalizeInteger(
    section.item_limit,
    12,
    1,
    48,
  );

  const selectedIds = [
    ...new Set(
      (section.category_ids ?? [])
        .filter(
          (id) =>
            Number.isSafeInteger(id) &&
            id > 0,
        ),
    ),
  ].slice(0, limit);

  // ========================================
  // Manually Selected Categories
  // ========================================

  if (selectedIds.length > 0) {
    const categories =
      await findHomepageCategoriesByIds(
        selectedIds,
      );

    return categories
      .slice(0, limit)
      .map(normalizeCategory);
  }

  // ========================================
  // Automatic Category Selection
  // ========================================

  const categoryId =
    section.category_id ?? 0;

  const parent =
    Number.isSafeInteger(categoryId) &&
    categoryId > 0
      ? categoryId
      : 0;

  const response =
    await getCategories({
      page: 1,

      perPage: limit,

      parent,

      hideEmpty: true,
    });

  return response.items
    .slice(0, limit)
    .map(normalizeCategory);
}
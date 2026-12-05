import "server-only";

import {
  findHomepageCategoryById,
} from "./category-catalog";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import type {
  WooCategory,
} from "@/types/woocommerce";

export interface CategoryProductMetadata {
  id: number;

  name: string;

  slug: string;

  href: string;

  count: number;
}

// ==========================================
// Normalize Category Metadata
// ==========================================

function normalizeCategoryMetadata(
  category: WooCategory,
): CategoryProductMetadata {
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

    href,

    count: category.count,
  };
}

// ==========================================
// Resolve Category by ID
// ==========================================

export async function getCategoryProductMetadata(
  categoryId: number,
): Promise<CategoryProductMetadata | null> {
  const category =
    await findHomepageCategoryById(
      categoryId,
    );

  if (!category) {
    return null;
  }

  return normalizeCategoryMetadata(
    category,
  );
}
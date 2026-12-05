import "server-only";

import { cache } from "react";

import { decode } from "he";

import {
  getHomepageCategoryCatalog,
} from "@/lib/homepage/category-catalog";

import {
  getSafeProductImage,
} from "@/lib/product/images";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import {
  buildCategoryPath,
  getCategoryAncestors,
  normalizeCategorySegments,
} from "./paths";

import type {
  WooCategory,
} from "@/types/woocommerce";

import type {
  HomepageCategory,
} from "@/lib/homepage/categories";

import type {
  CategoryArchive,
  CategoryArchiveResult,
} from "./types";

// ==========================================
// Convert Category Description to Plain Text
// ==========================================

function normalizeDescription(
  description: string | null | undefined,
): string {
  return decode(
    (description ?? "").replace(
      /<[^>]*>/g,
      " ",
    ),
  )
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 4000);
}

// ==========================================
// Resolve Category Navigation Path
// ==========================================

function getCategoryHref(
  category: WooCategory,

  categories: readonly WooCategory[],
): string {
  const permalink =
    normalizeNavigationLink(
      category.permalink,
    );

  if (
    permalink?.startsWith(
      "/product-category/",
    )
  ) {
    return permalink;
  }

  return buildCategoryPath(
    category,
    categories,
  );
}

// ==========================================
// Normalize Archive Metadata
// ==========================================

function normalizeArchive(
  category: WooCategory,

  categories: readonly WooCategory[],
): CategoryArchive {
  return {
    id: category.id,

    name: decode(
      category.name,
    ).trim(),

    slug: category.slug,

    parent: category.parent ?? 0,

    count: Math.max(
      category.count ?? 0,
      0,
    ),

    description:
      normalizeDescription(
        category.description,
      ),

    href: getCategoryHref(
      category,
      categories,
    ),
  };
}

// ==========================================
// Normalize Child Category
// ==========================================

function normalizeChildCategory(
  category: WooCategory,

  categories: readonly WooCategory[],
): HomepageCategory {
  const archive =
    normalizeArchive(
      category,
      categories,
    );

  return {
    id: archive.id,

    name: archive.name,

    slug: archive.slug,

    parent: archive.parent,

    count: archive.count,

    href: archive.href,

    image: getSafeProductImage(
      category.image?.src,
    ),

    imageAlt:
      decode(
        category.image?.alt ||
        archive.name,
      ),
  };
}

// ==========================================
// Resolve Category Archive
// ==========================================

export const getCategoryArchive = cache(
  async (
    path: string,
  ): Promise<CategoryArchiveResult> => {
    const segments =
      normalizeCategorySegments(
        path.split("/"),
      );

    if (!segments) {
      return {
        status: "not_found",
      };
    }

    try {
      const categories =
        await getHomepageCategoryCatalog();

      const finalSlug =
        segments[segments.length - 1];

      const matchingCategories =
        categories.filter(
          (category) =>
            category.slug === finalSlug ||
            decodeURIComponentSafe(
              category.slug,
            ) === finalSlug,
        );

      let selected:
        | WooCategory
        | undefined;

      // ==================================
      // Single-slug Category URL
      // ==================================

      if (segments.length === 1) {
        if (
          matchingCategories.length === 1
        ) {
          selected =
            matchingCategories[0];
        }
      }

      // ==================================
      // Hierarchical Category URL
      // ==================================

      else {
        selected =
          matchingCategories.find(
            (category) => {
              const ancestors =
                getCategoryAncestors(
                  category,
                  categories,
                );

              const expected = [
                ...ancestors.map(
                  (item) =>
                    decodeURIComponentSafe(
                      item.slug,
                    ),
                ),

                decodeURIComponentSafe(
                  category.slug,
                ),
              ];

              return (
                expected.length ===
                  segments.length &&

                expected.every(
                  (value, index) =>
                    value ===
                    decodeURIComponentSafe(
                      segments[index],
                    ),
                )
              );
            },
          );
      }

      if (!selected) {
        return {
          status: "not_found",
        };
      }

      const ancestors =
        getCategoryAncestors(
          selected,
          categories,
        );

      const children = categories
        .filter(
          (category) =>
            category.parent ===
            selected.id,
        )
        .slice(0, 48)
        .map((category) =>
          normalizeChildCategory(
            category,
            categories,
          ),
        );

      return {
        status: "ready",

        category:
          normalizeArchive(
            selected,
            categories,
          ),

        ancestors: ancestors.map(
          (category) =>
            normalizeArchive(
              category,
              categories,
            ),
        ),

        children,

        requestedPath:
          `/product-category/${segments
            .map(encodeURIComponent)
            .join("/")}`,
      };
    } catch {
      return {
        status: "unavailable",
      };
    }
  },
);

// ==========================================
// Safe URI Decoding
// ==========================================

function decodeURIComponentSafe(
  value: string,
): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
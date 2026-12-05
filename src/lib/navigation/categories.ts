import "server-only";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import { CACHE_TAGS } from "@/lib/cache/tags";

import {
  getCategories,
} from "@/lib/woocommerce/categories";

import {
  normalizeNavigationLink,
} from "./links";

import type {
  WooCategory,
} from "@/types/woocommerce";

import type {
  NavigationItem,
} from "@/types/wordpress";

const MAX_CATEGORY_PAGES = 10;

const MAX_CATEGORY_DEPTH = 5;

function buildCategoryTree(
  categories: WooCategory[],
): NavigationItem[] {
  const grouped = new Map<
    number,
    WooCategory[]
  >();

  for (const category of categories) {
    const parent = category.parent ?? 0;

    const children =
      grouped.get(parent) ?? [];

    children.push(category);

    grouped.set(parent, children);
  }

  function build(
    parentId: number,
    depth = 1,
    ancestors = new Set<number>(),
  ): NavigationItem[] {
    if (depth > MAX_CATEGORY_DEPTH) {
      return [];
    }

    const children =
      grouped.get(parentId) ?? [];

    return children
      .filter(
        (category) =>
          !ancestors.has(category.id),
      )
      .map((category, index) => {
        const nextAncestors = new Set(
          ancestors,
        );

        nextAncestors.add(category.id);

        const permalink =
          normalizeNavigationLink(
            category.permalink,
          );

        const url =
          permalink?.startsWith("/")
            ? permalink
            : `/product-category/${encodeURIComponent(
                category.slug,
              )}`;

        return {
          id: category.id,

          parent_id: parentId,

          label: category.name,

          url,

          target: "_self" as const,

          external: false,

          type: "taxonomy",

          object: "product_cat",

          object_id: category.id,

          description: "",

          classes: [],

          order: index,

          children: build(
            category.id,
            depth + 1,
            nextAncestors,
          ),
        };
      });
  }

  return build(0);
}

export async function getCategoryNavigation():
  Promise<NavigationItem[]> {
  "use cache";

  cacheLife({
    stale: 300,

    revalidate: 1800,

    expire: 3600,
  });

  cacheTag(
    CACHE_TAGS.CATEGORIES,
    CACHE_TAGS.MENUS,
  );

  const first = await getCategories({
    page: 1,

    perPage: 100,

    hideEmpty: true,
  });

  const categories = [...first.items];

  const totalPages = Math.min(
    first.totalPages ?? 1,

    MAX_CATEGORY_PAGES,
  );

  if (totalPages > 1) {
    for (
      let page = 2;
      page <= totalPages;
      page++
    ) {
      const response = await getCategories({
        page,

        perPage: 100,

        hideEmpty: true,
      });

      categories.push(
        ...response.items,
      );
    }
  }

  const uniqueCategories = [
    ...new Map(
      categories.map((category) => [
        category.id,
        category,
      ]),
    ).values(),
  ];

  return buildCategoryTree(
    uniqueCategories,
  );
}

export async function getCategoryNavigationSafe():
  Promise<NavigationItem[]> {
  try {
    return await getCategoryNavigation();
  } catch {
    console.warn(
      "[TechBazar] Category navigation unavailable",
    );

    return [];
  }
}
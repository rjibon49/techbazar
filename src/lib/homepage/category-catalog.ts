import "server-only";

import { cache } from "react";

import {
  getCategories,
} from "@/lib/woocommerce/categories";

import type {
  WooCategory,
} from "@/types/woocommerce";

const CATEGORY_PAGE_SIZE = 100;

const MAX_CATEGORY_PAGES = 10;

// ==========================================
// Shared Category Catalog
// ==========================================

export const getHomepageCategoryCatalog = cache(
  async (): Promise<WooCategory[]> => {
    const first = await getCategories({
      page: 1,

      perPage: CATEGORY_PAGE_SIZE,

      hideEmpty: false,
    });

    const categories = [...first.items];

    if (!first.items.length) {
      return [];
    }

    const knownTotalPages =
      typeof first.totalPages === "number" &&
      Number.isSafeInteger(first.totalPages) &&
      first.totalPages > 0;

    if (knownTotalPages) {
      const totalPages = Math.min(
        first.totalPages ?? 1,
        MAX_CATEGORY_PAGES,
      );

      // Retrieve remaining pages in small batches.

      for (
        let start = 2;
        start <= totalPages;
        start += 3
      ) {
        const pages = Array.from(
          {
            length: Math.min(
              3,
              totalPages - start + 1,
            ),
          },
          (_, index) => start + index,
        );

        const responses = await Promise.all(
          pages.map((page) =>
            getCategories({
              page,

              perPage: CATEGORY_PAGE_SIZE,

              hideEmpty: false,
            }),
          ),
        );

        for (const response of responses) {
          categories.push(...response.items);
        }
      }
    } else if (
      first.items.length === CATEGORY_PAGE_SIZE
    ) {
      // Fallback when pagination headers
      // are unavailable.

      for (
        let page = 2;
        page <= MAX_CATEGORY_PAGES;
        page++
      ) {
        const response = await getCategories({
          page,

          perPage: CATEGORY_PAGE_SIZE,

          hideEmpty: false,
        });

        categories.push(...response.items);

        if (
          response.items.length <
          CATEGORY_PAGE_SIZE
        ) {
          break;
        }
      }
    }

    return [
      ...new Map(
        categories.map((category) => [
          category.id,
          category,
        ]),
      ).values(),
    ];
  },
);

// ==========================================
// Retrieve Category by ID
// ==========================================

export async function findHomepageCategoryById(
  id: number,
): Promise<WooCategory | null> {
  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  const categories =
    await getHomepageCategoryCatalog();

  return (
    categories.find(
      (category) => category.id === id,
    ) ?? null
  );
}

// ==========================================
// Retrieve Selected Categories
// ==========================================

export async function findHomepageCategoriesByIds(
  ids: readonly number[],
): Promise<WooCategory[]> {
  const selectedIds = [
    ...new Set(
      ids.filter(
        (id) =>
          Number.isSafeInteger(id) &&
          id > 0,
      ),
    ),
  ].slice(0, 48);

  if (!selectedIds.length) {
    return [];
  }

  const categories =
    await getHomepageCategoryCatalog();

  const categoryMap = new Map(
    categories.map((category) => [
      category.id,
      category,
    ]),
  );

  return selectedIds.flatMap((id) => {
    const category = categoryMap.get(id);

    return category ? [category] : [];
  });
}
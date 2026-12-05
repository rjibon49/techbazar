import "server-only";

import { wooCommerceGet } from "./client";
import { WooCommerceError } from "./errors";
import { storeCategoriesSchema } from "./schemas";

import type {
  WooCategory,
  WooPaginatedResponse,
} from "@/types/woocommerce";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import {
  CACHE_TAGS,
} from "@/lib/cache/tags";

interface CategoryQuery {
  page?: number;
  perPage?: number;
  parent?: number;
  hideEmpty?: boolean;
  search?: string;
}

export async function getCategories(
  query: CategoryQuery = {},
): Promise<WooPaginatedResponse<WooCategory>> {
  "use cache";

  cacheLife({
    stale: 300,
    revalidate: 1800,
    expire: 3600,
  });

  cacheTag(CACHE_TAGS.CATEGORIES);
  
  const response = await wooCommerceGet<unknown>(
    "products/categories",
    {
      namespace: "store",

      params: {
        page: query.page ?? 1,
        search: query.search,
        per_page: Math.min(
          Math.max(query.perPage ?? 100, 1),
          100,
        ),

        parent: query.parent,

        hide_empty: query.hideEmpty ?? true,
      },
    },
  );

  const result = storeCategoriesSchema.safeParse(
    response.data,
  );

  if (!result.success) {
    throw new WooCommerceError(
      "Invalid category response structure",
      502,
      "INVALID_CATEGORY_DATA",
    );
  }

  return {
    items: result.data,
    total: response.total,
    totalPages: response.totalPages,
  };
}

export async function getParentCategories(): Promise<
  WooCategory[]
> {
  const response = await getCategories({
    parent: 0,
  });

  return response.items;
}

export async function getChildCategories(
  parentId: number,
): Promise<WooCategory[]> {
  const response = await getCategories({
    parent: parentId,
  });

  return response.items;
}
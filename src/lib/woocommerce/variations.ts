import "server-only";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import {
  wooCommerceGet,
} from "./client";

import {
  CACHE_TAGS,
} from "@/lib/cache/tags";

import {
  storeVariationsSchema,
} from "./schemas";

import type {
  WooProductVariation,
} from "@/types/woocommerce";

// ==========================================
// Variation API Configuration
// ==========================================

const VARIATION_PAGE_SIZE = 100;

const MAX_VARIATION_PAGES = 5;

// ==========================================
// Retrieve Product Variations
// ==========================================

export async function getProductVariations(
  parentId: number,
): Promise<WooProductVariation[]> {
  "use cache";

  cacheLife({
    stale: 60,

    revalidate: 300,

    expire: 600,
  });

  cacheTag(
    CACHE_TAGS.PRODUCTS,
  );

  if (
    !Number.isSafeInteger(parentId) ||
    parentId <= 0
  ) {
    return [];
  }

  const result:
    WooProductVariation[] = [];

  const seen =
    new Set<number>();

  // ========================================
  // Bounded Variation Pagination
  // ========================================

  for (
    let page = 1;
    page <= MAX_VARIATION_PAGES;
    page++
  ) {
    const response =
      await wooCommerceGet(
        "products",
        {
          namespace: "store",

          params: {
            type: "variation",

            "parent[0]":
              String(parentId),

            page:
              String(page),

            per_page:
              String(
                VARIATION_PAGE_SIZE,
              ),
          },
        },
      );

    const parsed =
      storeVariationsSchema.safeParse(
        response.data,
      );

    if (!parsed.success) {
      throw new Error(
        "Invalid WooCommerce variation response",
      );
    }

    for (
      const variation of parsed.data
    ) {
      if (
        seen.has(variation.id)
      ) {
        continue;
      }

      if (
        variation.parent !== undefined &&
        variation.parent !== parentId
      ) {
        continue;
      }

      seen.add(variation.id);

      result.push(variation);
    }

    if (
      parsed.data.length <
      VARIATION_PAGE_SIZE
    ) {
      return result;
    }
  }

  // The configured limit was reached.
  // Avoid presenting incomplete matching data.

  throw new Error(
    "Product variation catalog exceeds supported pagination limit",
  );
}
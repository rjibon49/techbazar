import "server-only";

import { cache } from "react";

import { decode } from "he";

import {
  getProductAttributes,
  getProductAttributeTerms,
} from "@/lib/woocommerce/attributes";

import type {
  ShopAttributeGroup,
} from "./types";

const MAX_ATTRIBUTE_GROUPS = 12;

const MAX_CONCURRENT_REQUESTS = 3;

// ==========================================
// Discover Available Attribute Filters
// ==========================================

export const getShopAttributeGroups = cache(
  async (): Promise<ShopAttributeGroup[]> => {
    const attributes =
      await getProductAttributes();

    const selected = attributes
      .filter(
        (attribute) =>
          attribute.taxonomy !== "pa_brand",
      )
      .slice(0, MAX_ATTRIBUTE_GROUPS);

    const groups: ShopAttributeGroup[] = [];

    // Limit upstream request concurrency.

    for (
      let start = 0;
      start < selected.length;
      start += MAX_CONCURRENT_REQUESTS
    ) {
      const batch = selected.slice(
        start,

        start + MAX_CONCURRENT_REQUESTS,
      );

      const results = await Promise.all(
        batch.map(async (attribute) => {
          try {
            const terms =
              await getProductAttributeTerms(
                attribute.id,
              );

            const options = terms
              .filter((term) => term.count > 0)
              .map((term) => ({
                id: term.id,

                name: decode(term.name).trim(),

                slug: term.slug,
              }))
              .filter((term) =>
                Boolean(term.name),
              );

            if (!options.length) {
              return null;
            }

            return {
              id: attribute.id,

              name: decode(attribute.name),

              taxonomy: attribute.taxonomy,

              terms: options,
            };
          } catch {
            return null;
          }
        }),
      );

      for (const result of results) {
        if (result) {
          groups.push(result);
        }
      }
    }

    return groups;
  },
);
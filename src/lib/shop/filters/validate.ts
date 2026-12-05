import "server-only";

import {
  getShopAttributeGroups,
} from "./attributes";

import {
  createEmptyShopFilters,
} from "./query";

import type {
  ShopQuery,
} from "../types";

// ==========================================
// Validate Registered Attribute Filters
// ==========================================

export async function validateShopQuery(
  query: ShopQuery,
): Promise<ShopQuery> {
  const filters =
    query.filters ??
    createEmptyShopFilters();

  if (!filters.attributes.length) {
    return query;
  }

  const groups =
    await getShopAttributeGroups()
      .catch(() => null);

  // Metadata failure must not allow
  // unverified taxonomy parameters.

  if (groups === null) {
    throw new Error(
      "Attribute validation is temporarily unavailable",
    );
  }

  const groupMap =
    new Map(
      groups.map(
        (group) => [
          group.taxonomy,
          group,
        ],
      ),
    );

  const attributes =
    filters.attributes.filter(
      (attribute) => {
        const group =
          groupMap.get(
            attribute.taxonomy,
          );

        if (!group) {
          return false;
        }

        return group.terms.some(
          (term) =>
            term.id ===
            attribute.termId,
        );
      },
    );

  return {
    ...query,

    filters: {
      ...filters,

      attributes,
    },
  };
}
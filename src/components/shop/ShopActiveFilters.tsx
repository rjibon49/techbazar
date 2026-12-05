import "server-only";

import Link from "next/link";

import {
  X,
  RotateCcw,
} from "lucide-react";

import {
  getShopFilterData,
} from "@/lib/shop/filters/service";

import {
  getShopAttributeGroups,
} from "@/lib/shop/filters/attributes";

import {
  buildShopFilterChips,
} from "@/lib/shop/filters/chips";

import {
  countShopFilters,
  createEmptyShopFilters,
} from "@/lib/shop/filters/query";

import {
  buildShopUrl,
} from "@/lib/shop/query";

import {
  SHOP_CONFIG,
} from "@/lib/shop/config";

import type {
  ShopQuery,
} from "@/lib/shop/types";

interface ShopActiveFiltersProps {
  query: ShopQuery;
  basePath?: string;
  categoryId?: number;
  brandId?: number;
}

export default async function ShopActiveFilters({
  query,
  basePath = SHOP_CONFIG.path,
  categoryId,
  brandId,
}: ShopActiveFiltersProps) {
  const activeCount =
    countShopFilters(
      query.filters,
    );

  if (activeCount === 0) {
    return null;
  }

  const [
    data,

    attributeGroups,
  ] = await Promise.all([
    getShopFilterData({
      categoryId,
      brandId,
    }).catch(() => null),

    query.filters?.attributes.length
      ? getShopAttributeGroups()
          .catch(() => [])
      : Promise.resolve([]),
  ]);

  const chips =
    buildShopFilterChips(
      query,
      basePath,
      data,
      attributeGroups,
    );

  const clearAllHref =
    buildShopUrl(
      {
        ...query,

        page: 1,

        filters:
          createEmptyShopFilters(),
      },

      basePath,
    );

  return (
    <section
      aria-label="Active product filters"
      className="shop-active-filters"
    >

      <span className="text-xs font-semibold text-muted">

        Active Filters:

      </span>

      {chips.map((chip) => (

        <Link
          key={chip.key}
          href={chip.href}
          prefetch={false}
          aria-label={`Remove filter: ${chip.label}`}
          className="shop-filter-chip"
        >

          <span>

            {chip.label}

          </span>

          <X
            size={13}
            aria-hidden="true"
            className="shrink-0"
          />

        </Link>

      ))}

      <Link
        href={clearAllHref}
        prefetch={false}
        className="shop-clear-filters"
      >

        <RotateCcw
          size={13}
          aria-hidden="true"
        />

        Clear All

      </Link>

    </section>
  );
}
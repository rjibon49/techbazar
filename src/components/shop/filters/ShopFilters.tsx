import "server-only";

import {
  getCollectionAwareFilters,
} from "@/lib/shop/filters/service";

import {
  SHOP_CONFIG,
} from "@/lib/shop/config";

import {
  buildShopUrl,
} from "@/lib/shop/query";

import ShopFilterForm from
  "./ShopFilterForm";

import type {
  ShopQuery,
} from "@/lib/shop/types";

interface ShopFiltersProps {
  categoryId?: number;

  brandId?: number;

  query?: ShopQuery;

  basePath?: string;
}

export default async function ShopFilters({
  categoryId,

  brandId,

  query = {
    page: SHOP_CONFIG.defaultPage,

    perPage: SHOP_CONFIG.defaultPageSize,
  },

  basePath = SHOP_CONFIG.path,
}: ShopFiltersProps) {
  const {
    data,

    attributeGroups,

    dynamicCountsAvailable,
  } = await getCollectionAwareFilters(
    {
      categoryId,

      brandId,
    },

    query.filters,
  );

  const formKey =
    buildShopUrl(
      {
        page: 1,

        perPage:
          SHOP_CONFIG.defaultPageSize,

        filters:
          query.filters,
      },

      basePath,
    );

  return (
    <ShopFilterForm
      key={formKey}
      data={data}
      attributeGroups={attributeGroups}
      query={query}
      basePath={basePath}
      dynamicCountsAvailable={
        dynamicCountsAvailable
      }
      hideBrandFilter={
        brandId !== undefined
      }
    />
  );
}
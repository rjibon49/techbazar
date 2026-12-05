import "server-only";

import { Suspense } from "react";

import ShopFilterDrawer from
  "./ShopFilterDrawer";

import ShopSidebar from
  "./ShopSidebar";

import ShopFiltersLoading from
  "./filters/ShopFiltersLoading";

import {
  countShopFilters,
} from "@/lib/shop/filters/query";

import {
  SHOP_CONFIG,
} from "@/lib/shop/config";

import type {
  ShopQuery,
} from "@/lib/shop/types";

// ==========================================
// Component Props
// ==========================================

interface MobileShopFiltersProps {
  query: ShopQuery;

  basePath?: string;

  activeCategoryId?: number;
}

// ==========================================
// Mobile Shop Filters
// ==========================================

export default function MobileShopFilters({
  query,

  basePath = SHOP_CONFIG.path,

  activeCategoryId,
}: MobileShopFiltersProps) {
  const activeCount =
    countShopFilters(
      query.filters,
    );

  return (
    <div className="mobile-shop-filter-controls">

      <ShopFilterDrawer
        activeCount={activeCount}
      >

        <Suspense
          fallback={
            <ShopFiltersLoading />
          }
        >

          <ShopSidebar
            query={query}
            basePath={basePath}
            activeCategoryId={
              activeCategoryId
            }
            instance="mobile"
          />

        </Suspense>

      </ShopFilterDrawer>

    </div>
  );
}
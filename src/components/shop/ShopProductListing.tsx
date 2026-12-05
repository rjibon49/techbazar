import "server-only";

import { Suspense } from "react";

import ProductGrid from
  "@/components/product/ProductGrid";

import ShopEmptyState from
  "./ShopEmptyState";

import ShopPagination from
  "./ShopPagination";

import ShopToolbar from
  "./ShopToolbar";

import ShopActiveFilters from
  "./ShopActiveFilters";

import {
  getShopRequestProducts,
} from "@/lib/shop/request-data";

import {
  SHOP_CONFIG,
} from "@/lib/shop/config";

import {
  buildShopUrl,
} from "@/lib/shop/query";

import {
  countShopFilters,
  createEmptyShopFilters,
} from "@/lib/shop/filters/query";

import type {
  ShopQuery,
} from "@/lib/shop/types";

interface ShopProductListingProps {
  query?: ShopQuery;

  basePath?: string;

  categoryId?: number;

  brandId?: number;
}

// ==========================================
// Shared Product Listing
// ==========================================

export default async function ShopProductListing({
  query = {
    page: SHOP_CONFIG.defaultPage,

    perPage: SHOP_CONFIG.defaultPageSize,
  },

  basePath = SHOP_CONFIG.path,

  categoryId,

  brandId,
}: ShopProductListingProps) {
  // A fixed brand archive must not carry
  // unrelated brand selection parameters.

  const effectiveQuery: ShopQuery =
    brandId !== undefined
      ? {
          ...query,

          filters: {
            ...(
              query.filters ??
              createEmptyShopFilters()
            ),

            brandIds: [],
          },
        }
      : query;

  const result =
    await getShopRequestProducts(
      effectiveQuery,

      {
        categoryId,

        brandId,
      },
    );

  const hasFilters =
    countShopFilters(
      effectiveQuery.filters,
    ) > 0;

  const retryHref =
    buildShopUrl(
      effectiveQuery,

      basePath,
    );

  const firstPageHref =
    buildShopUrl(
      {
        ...effectiveQuery,

        page: 1,
      },

      basePath,
    );

  const clearFiltersHref =
    buildShopUrl(
      {
        ...effectiveQuery,

        page: 1,

        filters:
          createEmptyShopFilters(),
      },

      basePath,
    );

  const activeFilters =
    hasFilters ? (
      <Suspense fallback={null}>

        <ShopActiveFilters
          query={effectiveQuery}
          basePath={basePath}
          categoryId={categoryId}
          brandId={brandId}
        />

      </Suspense>
    ) : null;

  // ========================================
  // API Failure
  // ========================================

  if (result.status === "unavailable") {
    return (
      <div className="min-w-0">

        {activeFilters}

        <ShopEmptyState
          unavailable
          retryHref={retryHref}
          firstPageHref={firstPageHref}
          clearFiltersHref={
            hasFilters
              ? clearFiltersHref
              : undefined
          }
        />

      </div>
    );
  }

  // ========================================
  // Out-of-Range Page
  // ========================================

  if (result.status === "out_of_range") {
    return (
      <div className="min-w-0">

        {activeFilters}

        <ShopEmptyState
          outOfRange
          firstPageHref={firstPageHref}
          clearFiltersHref={
            hasFilters
              ? clearFiltersHref
              : undefined
          }
        />

      </div>
    );
  }

  // ========================================
  // Empty Product Listing
  // ========================================

  if (result.status === "empty") {
    return (
      <div className="min-w-0">

        <ShopToolbar
          query={effectiveQuery}
          result={result}
          basePath={basePath}
        />

        {activeFilters}

        <ShopEmptyState
          clearFiltersHref={
            hasFilters
              ? clearFiltersHref
              : undefined
          }
        />

      </div>
    );
  }

  // ========================================
  // Product Listing
  // ========================================

  return (
    <section
      aria-label="Product listing"
      className="min-w-0"
    >

      <ShopToolbar
        query={effectiveQuery}
        result={result}
        basePath={basePath}
      />

      {activeFilters}

      <ProductGrid
        products={result.products}
        desktopColumns={
          SHOP_CONFIG.columns.desktop
        }
        tabletColumns={
          SHOP_CONFIG.columns.tablet
        }
        mobileColumns={
          SHOP_CONFIG.columns.mobile
        }
      />

      <ShopPagination
        query={effectiveQuery}
        totalPages={
          result.totalPages
        }
        hasPreviousPage={
          result.hasPreviousPage
        }
        hasNextPage={
          result.hasNextPage
        }
        basePath={basePath}
      />

    </section>
  );
}
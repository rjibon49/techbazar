import "server-only";

import { Suspense } from "react";

import {
  Tag,
  ArrowLeft,
} from "lucide-react";

import ShopFilters from
  "@/components/shop/filters/ShopFilters";

import ShopFiltersLoading from
  "@/components/shop/filters/ShopFiltersLoading";

import FilterNavigationLink from
  "@/components/shop/filters/FilterNavigationLink";

import type {
  BrandArchive,
} from "@/lib/brand/types";

import type {
  ShopQuery,
} from "@/lib/shop/types";

interface BrandSidebarProps {
  brand: BrandArchive;

  query: ShopQuery;
}

export default function BrandSidebar({
  brand,

  query,
}: BrandSidebarProps) {
  return (
    <div className="space-y-5">

      {/* Current Brand */}

      <section className="rounded-lg border border-border bg-surface">

        <div className="flex items-center gap-2 border-b border-border p-4">

          <Tag
            size={18}
            className="text-primary"
            aria-hidden="true"
          />

          <h2 className="text-sm font-semibold">

            Current Brand

          </h2>

        </div>

        <div className="space-y-3 p-4">

          <p className="break-words rounded-md bg-primary/10 px-3 py-3 text-sm font-semibold text-primary">

            {brand.name}

          </p>

          <FilterNavigationLink
            href="/shop"
            prefetch={false}
            className="inline-flex items-center gap-2 text-xs font-medium text-primary hover:underline"
          >
            <ArrowLeft
              size={14}
              aria-hidden="true"
            />

            Browse All Products

          </FilterNavigationLink>

        </div>

      </section>

      {/* Brand-Scoped Filters */}

      <Suspense
        fallback={
          <ShopFiltersLoading />
        }
      >

        <ShopFilters
          brandId={brand.id}
          query={query}
          basePath={brand.href}
        />

      </Suspense>

    </div>
  );
}
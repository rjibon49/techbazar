import type {
  CSSProperties,
} from "react";

import {
  SHOP_CONFIG,
} from "@/lib/shop/config";

// ==========================================
// Sidebar Skeleton
// ==========================================

export function ShopSidebarLoading() {
  return (
    <div
      role="status"
      aria-label="Loading categories"
      className="rounded-lg border border-border bg-surface p-4"
    >

      <div
        aria-hidden="true"
        className="mb-5 h-5 w-40 rounded bg-slate-200 motion-safe:animate-pulse"
      />

      <div
        aria-hidden="true"
        className="space-y-4"
      >

        {Array.from(
          { length: 10 },
          (_, index) => (
            <div
              key={index}
              className="h-4 rounded bg-slate-100 motion-safe:animate-pulse"
            />
          ),
        )}

      </div>

    </div>
  );
}

// ==========================================
// Product Listing Skeleton
// ==========================================

export function ShopProductsLoading() {
  const styles = {
    "--product-cols-desktop":
      SHOP_CONFIG.columns.desktop,

    "--product-cols-tablet":
      SHOP_CONFIG.columns.tablet,

    "--product-cols-mobile":
      SHOP_CONFIG.columns.mobile,
  } as CSSProperties;

  return (
    <div
      role="status"
      aria-label="Loading products"
      className="min-w-0"
    >

      <div
        aria-hidden="true"
        className="mb-5 flex h-12 items-center rounded-lg border border-border bg-surface px-4"
      >

        <div className="h-4 w-40 rounded bg-slate-200 motion-safe:animate-pulse" />

      </div>

      <div
        style={styles}
        aria-hidden="true"
        className="product-grid"
      >

        {Array.from(
          { length: 12 },
          (_, index) => (

            <div
              key={index}
              className="overflow-hidden rounded-lg border border-border bg-surface p-3 motion-safe:animate-pulse"
            >

              <div className="aspect-square rounded-md bg-slate-100" />

              <div className="mt-4 h-3 w-1/3 rounded bg-slate-100" />

              <div className="mt-3 h-4 w-full rounded bg-slate-200" />

              <div className="mt-2 h-4 w-2/3 rounded bg-slate-200" />

              <div className="mt-4 h-5 w-24 rounded bg-slate-200" />

              <div className="mt-4 h-9 rounded-md bg-slate-100" />

            </div>

          ),
        )}

      </div>

    </div>
  );
}
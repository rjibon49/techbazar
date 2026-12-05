import "server-only";

import { Suspense } from "react";

import { decode } from "he";

import {
  LayoutGrid,
  ChevronRight,
} from "lucide-react";

import { cn } from "@/lib/utils";

import FilterNavigationLink from
  "./filters/FilterNavigationLink";

import ShopFilters from
  "./filters/ShopFilters";

import ShopFiltersLoading from
  "./filters/ShopFiltersLoading";

import {
  getHomepageCategoryCatalog,
} from "@/lib/homepage/category-catalog";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import {
  buildCategoryPath,
  getCategoryAncestors,
} from "@/lib/category/paths";

import {
  SHOP_CONFIG,
} from "@/lib/shop/config";

import type {
  WooCategory,
} from "@/types/woocommerce";

import type {
  ShopQuery,
} from "@/lib/shop/types";

// ==========================================
// Component Types
// ==========================================

interface ShopSidebarProps {
  activeCategoryId?: number;

  query?: ShopQuery;

  basePath?: string;

  instance?: "desktop" | "mobile";
}

interface CategoryBranchProps {
  category: WooCategory;

  categories: WooCategory[];

  activeCategoryId?: number;

  expandedIds: Set<number>;

  depth?: number;

  visited?: ReadonlySet<number>;
}

// ==========================================
// Recursive Category Branch
// ==========================================

function CategoryBranch({
  category,

  categories,

  activeCategoryId,

  expandedIds,

  depth = 0,

  visited = new Set<number>(),
}: CategoryBranchProps) {
  if (
    depth >= 10 ||
    visited.has(category.id)
  ) {
    return null;
  }

  const active =
    category.id === activeCategoryId;

  const expanded =
    expandedIds.has(category.id);

  const children =
    categories.filter(
      (item) =>
        item.parent === category.id &&
        item.id !== category.id,
    );

  const permalink =
    normalizeNavigationLink(
      category.permalink,
    );

  const href =
    permalink?.startsWith(
      "/product-category/",
    )
      ? permalink
      : buildCategoryPath(
          category,
          categories,
        );

  const nextVisited = new Set([
    ...visited,

    category.id,
  ]);

  return (
    <li>

      <FilterNavigationLink
        href={href}
        prefetch={false}
        aria-current={
          active
            ? "page"
            : undefined
        }
        className={cn(
          "flex items-center justify-between gap-2 rounded-md px-3 py-2.5 text-sm transition-colors",

          active
            ? "bg-primary/10 font-semibold text-primary"
            : "text-foreground hover:bg-primary/5 hover:text-primary",
        )}
      >

        <span className="flex min-w-0 items-center gap-2">

          {children.length > 0 && (
            <ChevronRight
              size={13}
              aria-hidden="true"
              className={cn(
                "shrink-0 transition-transform",

                expanded &&
                  "rotate-90",
              )}
            />
          )}

          <span className="min-w-0 break-words">

            {decode(category.name)}

          </span>

        </span>

        <span className="shrink-0 text-xs text-muted">

          {Math.max(
            category.count ?? 0,
            0,
          ).toLocaleString("en-BD")}

        </span>

      </FilterNavigationLink>

      {expanded &&
        children.length > 0 && (

          <ul className="ml-3 border-l border-border pl-2">

            {children.map((child) => (

              <CategoryBranch
                key={child.id}
                category={child}
                categories={categories}
                activeCategoryId={
                  activeCategoryId
                }
                expandedIds={
                  expandedIds
                }
                depth={depth + 1}
                visited={nextVisited}
              />

            ))}

          </ul>

        )}

    </li>
  );
}

// ==========================================
// Category Navigation
// ==========================================

async function ShopCategoryNavigation({
  activeCategoryId,

  instance = "desktop",
}: ShopSidebarProps) {
  const categories =
    await getHomepageCategoryCatalog()
      .catch(() => null);

  const expandedIds =
    new Set<number>();

  const headingId =
    `shop-category-title-${instance}`;

  // ========================================
  // Expand Active Category Hierarchy
  // ========================================

  if (
    categories &&
    activeCategoryId
  ) {
    const active =
      categories.find(
        (category) =>
          category.id ===
          activeCategoryId,
      );

    if (active) {
      expandedIds.add(active.id);

      for (
        const ancestor of
        getCategoryAncestors(
          active,
          categories,
        )
      ) {
        expandedIds.add(
          ancestor.id,
        );
      }
    }
  }

  const rootCategories =
    categories?.filter(
      (category) =>
        (category.parent ?? 0) === 0,
    ) ?? [];

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-lg border border-border bg-surface"
    >

      {/* Category Heading */}

      <div className="flex items-center gap-2 border-b border-border px-4 py-4">

        <LayoutGrid
          size={18}
          className="text-primary"
          aria-hidden="true"
        />

        <h2
          id={headingId}
          className="text-base font-semibold"
        >

          Product Categories

        </h2>

      </div>

      {/* Category List */}

      <div className="p-2">

        <FilterNavigationLink
          href="/shop"
          prefetch={false}
          aria-current={
            !activeCategoryId
              ? "page"
              : undefined
          }
          className={cn(
            "block rounded-md px-3 py-3 text-sm",

            !activeCategoryId
              ? "bg-primary/10 font-semibold text-primary"
              : "hover:bg-primary/5 hover:text-primary",
          )}
        >

          All Products

        </FilterNavigationLink>

        {categories === null ? (

          <p className="px-3 py-5 text-xs leading-5 text-muted">

            Categories are temporarily
            unavailable.

          </p>

        ) : rootCategories.length === 0 ? (

          <p className="px-3 py-5 text-xs leading-5 text-muted">

            No product categories available.

          </p>

        ) : (

          <nav
            aria-label="Product categories"
            className="mt-2"
          >

            <ul className="space-y-1">

              {rootCategories.map(
                (category) => (

                  <CategoryBranch
                    key={category.id}
                    category={category}
                    categories={categories}
                    activeCategoryId={
                      activeCategoryId
                    }
                    expandedIds={
                      expandedIds
                    }
                  />

                ),
              )}

            </ul>

          </nav>

        )}

      </div>

    </section>
  );
}

// ==========================================
// Category Navigation Skeleton
// ==========================================

function CategoryNavigationLoading() {
  return (
    <div
      role="status"
      aria-label="Loading category navigation"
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
          { length: 8 },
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
// Main Shop Sidebar
// ==========================================

export default function ShopSidebar({
  activeCategoryId,

  query = {
    page: SHOP_CONFIG.defaultPage,

    perPage: SHOP_CONFIG.defaultPageSize,
  },

  basePath = SHOP_CONFIG.path,

  instance = "desktop",
}: ShopSidebarProps) {
  return (
    <div className="space-y-5">

      {/* Category Navigation */}

      <Suspense
        fallback={
          <CategoryNavigationLoading />
        }
      >

        <ShopCategoryNavigation
          activeCategoryId={
            activeCategoryId
          }
          instance={instance}
        />

      </Suspense>

      {/* Functional Product Filters */}

      <Suspense
        key={
          `${instance}:${activeCategoryId ?? "all"}`
        }
        fallback={
          <ShopFiltersLoading />
        }
      >

        <ShopFilters
          categoryId={activeCategoryId}
          query={query}
          basePath={basePath}
        />

      </Suspense>

    </div>
  );
}
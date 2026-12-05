import Link from "next/link";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { cn } from "@/lib/utils";

import {
  SHOP_CONFIG,
} from "@/lib/shop/config";

import {
  buildShopUrl,
} from "@/lib/shop/query";

import {
  getPaginationItems,
} from "@/lib/shop/pagination";

import type {
  ShopQuery,
} from "@/lib/shop/types";

interface ShopPaginationProps {
  query: ShopQuery;

  totalPages: number | null;

  hasPreviousPage: boolean;

  hasNextPage: boolean;

  basePath?: string;

  className?: string;
}

export default function ShopPagination({
  query,

  totalPages,

  hasPreviousPage,

  hasNextPage,

  basePath = SHOP_CONFIG.path,

  className,
}: ShopPaginationProps) {
  const navigableTotalPages =
    totalPages !== null
      ? Math.min(
          totalPages,
          SHOP_CONFIG.maxPage,
        )
      : null;

  if (
    navigableTotalPages !== null &&
    navigableTotalPages <= 1 &&
    !hasPreviousPage
  ) {
    return null;
  }

  if (
    !hasPreviousPage &&
    !hasNextPage &&
    navigableTotalPages === null
  ) {
    return null;
  }

  const items =
    navigableTotalPages !== null
      ? getPaginationItems(
          query.page,
          navigableTotalPages,
          SHOP_CONFIG.paginationSiblingCount,
        )
      : [];

  const baseClassName =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-md border border-border px-3 text-sm font-medium transition-colors";

  const activeClassName =
    "border-primary bg-primary text-white";

  const linkClassName =
    "bg-surface text-foreground hover:border-primary hover:text-primary";

  const disabledClassName =
    "cursor-not-allowed bg-surface text-muted opacity-50";

  return (
    <nav
      aria-label="Product listing pagination"
      className={cn(
        "shop-pagination",
        className,
      )}
    >

      <ul className="flex flex-wrap items-center justify-center gap-1.5 md:gap-2">

        {/* Previous Page */}

        <li>
          {hasPreviousPage ? (
            <Link
              href={buildShopUrl(
                {
                  ...query,
                  page: query.page - 1,
                },
                basePath,
              )}
              prefetch={false}
              aria-label="Previous page"
              className={cn(
                baseClassName,
                linkClassName,
              )}
            >
              <ChevronLeft
                size={18}
                aria-hidden="true"
              />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              aria-label="Previous page unavailable"
              className={cn(
                baseClassName,
                disabledClassName,
              )}
            >
              <ChevronLeft
                size={18}
                aria-hidden="true"
              />
            </span>
          )}
        </li>

        {/* Page Numbers */}

        {items.map((item) => {
          if (typeof item !== "number") {
            return (
              <li
                key={item}
                aria-hidden="true"
                className="flex h-10 min-w-6 items-center justify-center text-muted"
              >
                ...
              </li>
            );
          }

          if (item === query.page) {
            return (
              <li key={item}>
                <span
                  aria-current="page"
                  aria-label={`Page ${item}, current page`}
                  className={cn(
                    baseClassName,
                    activeClassName,
                  )}
                >
                  {item}
                </span>
              </li>
            );
          }

          return (
            <li key={item}>
              <Link
                href={buildShopUrl(
                  {
                    ...query,
                    page: item,
                  },
                  basePath,
                )}
                prefetch={false}
                aria-label={`Go to page ${item}`}
                className={cn(
                  baseClassName,
                  linkClassName,
                )}
              >
                {item}
              </Link>
            </li>
          );
        })}

        {/* Unknown Total Page Count */}

        {navigableTotalPages === null && (
          <li>
            <span
              aria-current="page"
              className={cn(
                baseClassName,
                activeClassName,
              )}
            >
              {query.page}
            </span>
          </li>
        )}

        {/* Next Page */}

        <li>
          {hasNextPage &&
          query.page < SHOP_CONFIG.maxPage ? (
            <Link
              href={buildShopUrl(
                {
                  ...query,
                  page: query.page + 1,
                },
                basePath,
              )}
              prefetch={false}
              aria-label="Next page"
              className={cn(
                baseClassName,
                linkClassName,
              )}
            >
              <ChevronRight
                size={18}
                aria-hidden="true"
              />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              aria-label="Next page unavailable"
              className={cn(
                baseClassName,
                disabledClassName,
              )}
            >
              <ChevronRight
                size={18}
                aria-hidden="true"
              />
            </span>
          )}
        </li>

      </ul>

      <p className="mt-4 text-center text-xs text-muted">

        Page {query.page}

        {navigableTotalPages !== null &&
          ` of ${navigableTotalPages}`}

      </p>

    </nav>
  );
}
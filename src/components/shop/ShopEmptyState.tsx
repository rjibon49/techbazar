import Link from "next/link";

import {
  PackageSearch,
  RefreshCw,
  Search,
  ArrowLeft,
} from "lucide-react";

import {
  SHOP_CONFIG,
} from "@/lib/shop/config";

interface ShopEmptyStateProps {
  unavailable?: boolean;

  outOfRange?: boolean;

  retryHref?: string;

  firstPageHref?: string;
  clearFiltersHref?: string;
}

export default function ShopEmptyState({
  unavailable = false,

  outOfRange = false,

  retryHref = SHOP_CONFIG.path,
  clearFiltersHref,

  firstPageHref = SHOP_CONFIG.path,
}: ShopEmptyStateProps) {
  const title = unavailable
    ? "Unable to load products"
    : outOfRange
      ? "Product page unavailable"
      : "No products found";

  const description = unavailable
    ? "The product catalog is temporarily unavailable. Please try again."
    : outOfRange
      ? "The requested page is no longer available. Return to the first page to continue browsing."
      : clearFiltersHref
      ? "No products match your selected filters. Try adjusting or clearing your filters."
      : "There are currently no products available in this listing."

  return (
    <div
      role={unavailable ? "alert" : "status"}
      className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-border bg-surface px-5 py-12 text-center"
    >

      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">

        <PackageSearch
          size={32}
          aria-hidden="true"
        />

      </div>

      <h2 className="text-lg font-bold text-foreground md:text-xl">

        {title}

      </h2>

      <p className="mt-3 max-w-md text-sm leading-6 text-muted">

        {description}

      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">

        {unavailable && (
          <a
            href={retryHref}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white hover:opacity-90"
          >
            <RefreshCw
              size={16}
              aria-hidden="true"
            />

            Try Again
          </a>
        )}

        {outOfRange && !unavailable && (
          <Link
            href={firstPageHref}
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white hover:opacity-90"
          >
            <ArrowLeft
              size={16}
              aria-hidden="true"
            />

            Return to First Page
          </Link>
        )}

        {clearFiltersHref && (
          <Link
            href={clearFiltersHref}
            prefetch={false}
            className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white hover:opacity-90"
          >
            Clear Filters
          </Link>
        )}

        <Link
          href="/search"
          prefetch={false}
          className="inline-flex items-center gap-2 rounded-md border border-border px-5 py-3 text-sm font-semibold hover:border-primary"
        >
          <Search
            size={16}
            aria-hidden="true"
          />

          Search Products
        </Link>

      </div>

    </div>
  );
}
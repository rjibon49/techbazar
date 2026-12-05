"use client";

import Link from "next/link";

import {
  Search,
  Folder,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";

import ProductImage from
  "@/components/product/ProductImage";

import Spinner from
  "@/components/ui/Spinner";

import { cn } from "@/lib/utils";

import type {
  SearchSuggestionsResponse,
} from "@/types/search";

interface SearchSuggestionsProps {
  id: string;

  query: string;

  loading: boolean;

  error: string | null;

  results: SearchSuggestionsResponse | null;

  activeIndex: number;

  onActiveIndexChange: (index: number) => void;

  onClose: () => void;
}

export default function SearchSuggestions({
  id,
  query,
  loading,
  error,
  results,
  activeIndex,
  onActiveIndexChange,
  onClose,
}: SearchSuggestionsProps) {
  const products = results?.products ?? [];

  const categories = results?.categories ?? [];

  const hasResults =
    products.length > 0 ||
    categories.length > 0;

  const resultParams =
    new URLSearchParams({
      q: query,
    });

  if (results?.mode === "sku") {
    resultParams.set("mode", "sku");
  }

  const resultsUrl =
    `/search?${resultParams.toString()}`;

  return (
    <div className="search-suggestions">

      <div
        role="status"
        aria-live="polite"
        className="sr-only"
      >
        {loading
          ? "Searching products"
          : error
            ? error
            : `${products.length} product suggestions and ${categories.length} category suggestions`}
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-3 px-5 py-8">
          <Spinner size="sm" />

          <span className="text-sm text-muted">
            Searching products...
          </span>
        </div>
      ) : error ? (
        <div className="p-6 text-center text-sm text-muted">
          {error}
        </div>
      ) : null}

      {!loading && !error && !hasResults && (
        <div className="px-5 py-8 text-center">

          <Search
            size={28}
            className="mx-auto mb-3 text-muted"
          />

          <p className="font-medium">
            No products found
          </p>

          <p className="mt-1 text-xs text-muted">
            Try a different product name or SKU.
          </p>

        </div>
      )}

      <div
        id={id}
        role="listbox"
        aria-label="Search suggestions"
        className="custom-scrollbar max-h-[420px] overflow-y-auto"
      >

        {!loading &&
          !error &&
          products.length > 0 && (
            <>

              <div className="bg-slate-50 px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
                Products
              </div>

              {products.map((product, index) => (

                <Link
                  key={product.id}
                  id={`${id}-option-${index}`}
                  role="option"
                  aria-selected={
                    activeIndex === index
                  }
                  tabIndex={-1}
                  href={`/product/${encodeURIComponent(
                    product.slug,
                  )}`}
                  onMouseEnter={() =>
                    onActiveIndexChange(index)
                  }
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 border-b border-border/60 px-4 py-3",

                    activeIndex === index
                      ? "bg-primary/5"
                      : "hover:bg-slate-50",
                  )}
                >

                  <div className="w-14 shrink-0">

                    <ProductImage
                      src={product.image}
                      alt={product.imageAlt}
                      sizes="56px"
                      imageClassName="p-1"
                    />

                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="line-clamp-2 text-sm font-medium text-foreground">
                      {product.name}
                    </p>

                    {product.sku && (
                      <p className="mt-0.5 text-[10px] text-muted">
                        SKU: {product.sku}
                      </p>
                    )}

                    <div className="mt-1 flex flex-wrap items-center gap-2">

                      {product.price && (
                        <span className="text-sm font-bold text-primary">
                          {product.price}
                        </span>
                      )}

                      {product.regularPrice && (
                        <del className="text-[11px] text-muted">
                          {product.regularPrice}
                        </del>
                      )}

                    </div>

                    <span
                      className={
                        product.inStock
                          ? "text-[11px] text-green-700"
                          : "text-[11px] text-red-600"
                      }
                    >
                      {product.inStock
                        ? "In Stock"
                        : "Out of Stock"}
                    </span>

                  </div>

                  <ArrowUpRight
                    size={15}
                    className="shrink-0 text-muted"
                  />

                </Link>

              ))}

            </>
          )}

        {!loading &&
          !error &&
          categories.length > 0 && (
            <>

              <div className="bg-slate-50 px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
                Categories
              </div>

              {categories.map((category, index) => {
                const optionIndex =
                  products.length + index;

                return (
                  <Link
                    key={category.id}
                    id={`${id}-option-${optionIndex}`}
                    role="option"
                    aria-selected={
                      activeIndex === optionIndex
                    }
                    tabIndex={-1}
                    href={category.url}
                    onMouseEnter={() =>
                      onActiveIndexChange(
                        optionIndex,
                      )
                    }
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 text-sm",

                      activeIndex === optionIndex
                        ? "bg-primary/5"
                        : "hover:bg-slate-50",
                    )}
                  >

                    <Folder
                      size={17}
                      className="shrink-0 text-muted"
                    />

                    <span className="flex-1">
                      {category.name}
                    </span>

                    <span className="text-xs text-muted">
                      {category.count}
                    </span>

                  </Link>
                );
              })}

            </>
          )}

      </div>

      {!loading && !error && results?.partial && (
        <p className="border-t border-border px-4 py-2 text-xs text-muted">
          Some suggestions may be unavailable.
        </p>
      )}

      <div className="border-t border-border p-3">

        <Link
          href={resultsUrl}
          onClick={onClose}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >

          View all search results

          <ArrowRight size={16} />

        </Link>

      </div>

    </div>
  );
}
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import ProductReviewCard from
  "./ProductReviewCard";

import ProductReviewSummary from
  "./ProductReviewSummary";

import ProductReviewsLoading from
  "./ProductReviewsLoading";

import {
  normalizeReviewSort,
} from "@/lib/product-details/review-query";

import type {
  ProductReviewSort,
  ProductReviewsPage,
  ProductReviewSummary as ReviewSummary,
} from "@/lib/product-details/review-types";

// ==========================================
// Component Props
// ==========================================

interface ProductReviewsProps {
  productId: number;

  summary: ReviewSummary;

  initialPage: ProductReviewsPage | null;
}

// ==========================================
// Review Sort Options
// ==========================================

const SORT_OPTIONS = [
  {
    value: "latest",

    label: "Most recent",
  },
  {
    value: "oldest",

    label: "Oldest first",
  },
  {
    value: "highest",

    label: "Highest rating",
  },
  {
    value: "lowest",

    label: "Lowest rating",
  },
] as const;

// ==========================================
// Product Reviews
// ==========================================

export default function ProductReviews({
  productId,

  summary,

  initialPage,
}: ProductReviewsProps) {
  const [data, setData] =
    useState<ProductReviewsPage | null>(
      initialPage,
    );

  const [sort, setSort] =
    useState<ProductReviewSort>(
      initialPage?.sort ??
      "latest",
    );

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState(
      initialPage === null,
    );

  const controllerRef =
    useRef<AbortController | null>(
      null,
    );

  const requestIdRef =
    useRef(0);

  const listRef =
    useRef<HTMLDivElement>(null);

  // ========================================
  // Abort Requests on Unmount
  // ========================================

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();

      requestIdRef.current++;
    };
  }, []);

  // ========================================
  // Retrieve Review Page
  // ========================================

  async function loadReviews(
    page: number,

    requestedSort: ProductReviewSort,

    scrollToList = false,
  ) {
    controllerRef.current?.abort();

    const controller =
      new AbortController();

    controllerRef.current =
      controller;

    const requestId =
      ++requestIdRef.current;

    setLoading(true);

    setError(false);

    try {
      const params =
        new URLSearchParams({
          product_id:
            String(productId),

          page:
            String(page),

          sort:
            requestedSort,
        });

      const response =
        await fetch(
          `/api/product-reviews?${params.toString()}`,
          {
            signal:
              controller.signal,

            headers: {
              Accept:
                "application/json",
            },
          },
        );

      if (!response.ok) {
        throw new Error(
          "Review request failed",
        );
      }

      const result =
        await response.json() as ProductReviewsPage;

      if (
        !Array.isArray(result.reviews) ||

        result.page !== page ||

        result.sort !== requestedSort ||

        result.reviews.some(
          (review) =>
            review.productId !== productId,
        )
      ) {
        throw new Error(
          "Invalid review page response",
        );
      }

      if (
        requestId !==
          requestIdRef.current ||
        controller.signal.aborted
      ) {
        return;
      }

      setData(result);

      setSort(requestedSort);

      if (scrollToList) {
        listRef.current?.scrollIntoView({
          behavior: "instant",

          block: "start",
        });
      }
    } catch {
      if (
        !controller.signal.aborted &&
        requestId === requestIdRef.current
      ) {
        setError(true);
      }
    } finally {
      if (
        requestId === requestIdRef.current &&
        !controller.signal.aborted
      ) {
        setLoading(false);
      }
    }
  }

  // ========================================
  // Handle Review Sorting
  // ========================================

  function changeSort(
    value: string,
  ) {
    const nextSort =
      normalizeReviewSort(value);

    if (
      nextSort === sort
    ) {
      return;
    }

    void loadReviews(
      1,

      nextSort,
    );
  }

  // ========================================
  // Review Rendering
  // ========================================

  return (
    <section
      aria-label="Customer reviews"

      className="product-reviews"
    >

      {/* Rating Summary */}

      <ProductReviewSummary
        summary={summary}
      />

      {/* Review Navigation */}

      <div
        ref={listRef}

        className="product-review-toolbar"
      >

        <h2 className="text-lg font-bold">

          Customer Reviews

        </h2>

        <label className="product-review-sort">

          <span className="sr-only">

            Sort customer reviews

          </span>

          <select
            value={sort}

            disabled={loading}

            onChange={(event) =>
              changeSort(
                event.target.value,
              )
            }
          >

            {SORT_OPTIONS.map(
              (option) => (

                <option
                  key={option.value}

                  value={option.value}
                >

                  {option.label}

                </option>

              ),
            )}

          </select>

        </label>

      </div>

      {/* Request Failure */}

      {error && (

        <div
          role="alert"

          className="product-review-error"
        >

          <p className="text-sm">

            Customer reviews are temporarily
            unavailable.

          </p>

          <button
            type="button"

            disabled={loading}

            onClick={() =>
              void loadReviews(
                data?.page ?? 1,

                sort,
              )
            }

            className="product-review-retry"
          >

            <RefreshCw
              size={15}

              aria-hidden="true"
            />

            Try Again

          </button>

        </div>

      )}

      {/* Review List */}

      <div
        aria-busy={loading}

        className="product-review-list"
      >

        {loading ? (

          <ProductReviewsLoading />

        ) : data?.reviews.length ? (

          data.reviews.map(
            (review) => (

              <ProductReviewCard
                key={review.id}

                review={review}
              />

            ),
          )

        ) : !error && data ? (

          <div className="product-review-empty">

            <MessageSquare
              size={40}

              strokeWidth={1.3}

              aria-hidden="true"
            />

            <h3 className="text-base font-semibold">

              {data.page === 1
                ? "No reviews yet"
                : "No reviews on this page"}

            </h3>

            <p className="text-sm text-muted">

              {data.page === 1
                ? "Customer reviews will appear here when available."
                : "Return to a previous page to browse reviews."}

            </p>

          </div>

        ) : null}

      </div>

      {/* Review Pagination */}

      {data &&
        (
          data.hasPreviousPage ||
          data.hasNextPage
        ) && (

          <nav
            aria-label="Review pagination"

            className="product-review-pagination"
          >

            <button
              type="button"

              disabled={
                loading ||
                !data.hasPreviousPage
              }

              onClick={() =>
                void loadReviews(
                  data.page - 1,

                  sort,

                  true,
                )
              }

              aria-label="Previous review page"
            >

              <ChevronLeft
                size={18}

                aria-hidden="true"
              />

            </button>

            <span
              aria-live="polite"

              className="text-sm"
            >

              Page {data.page}

              {data.totalPages !== null &&
                data.totalPages > 0 &&
                ` of ${Math.min(data.totalPages, 100)}`}

            </span>

            <button
              type="button"

              disabled={
                loading ||
                !data.hasNextPage
              }

              onClick={() =>
                void loadReviews(
                  data.page + 1,

                  sort,

                  true,
                )
              }

              aria-label="Next review page"
            >

              <ChevronRight
                size={18}

                aria-hidden="true"
              />

            </button>

          </nav>

        )}

    </section>
  );
}
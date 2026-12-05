import "server-only";

import { cache } from "react";

import { decode } from "he";

import sanitizeHtml from "sanitize-html";

import {
  getWooProductReviews,
} from "@/lib/woocommerce/reviews";

import {
  PRODUCT_REVIEW_CONFIG,
} from "./review-query";

import type {
  WooProduct,
} from "@/types/woocommerce";

import type {
  WooStoreReview,
} from "@/lib/woocommerce/reviews";

import type {
  ProductReview,
  ProductReviewSort,
  ProductReviewQuery,
  ProductReviewsResult,
  ProductReviewSummary,
  ProductRatingDistribution,
} from "./review-types";

// ==========================================
// Normalize Public Review Text
// ==========================================

function normalizeReviewText(
  value: string,

  maxLength: number,
): string {
  const bounded =
    value.slice(
      0,
      maxLength * 5,
    );

  const plainText =
    sanitizeHtml(
      bounded,
      {
        allowedTags: [],

        allowedAttributes: {},

        nonTextTags: [
          "script",
          "style",
          "iframe",
          "textarea",
          "template",
        ],
      },
    );

  return decode(plainText)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

// ==========================================
// Normalize Review Date
// ==========================================

function normalizeReviewDate(
  gmt?: string | null,
): string | null {
  if (!gmt?.trim()) {
    return null;
  }

  const value =
    gmt.trim();

  const dateString =
    /(?:Z|[+-]\d{2}:\d{2})$/i.test(value)
      ? value
      : `${value}Z`;

  const date =
    new Date(dateString);

  return Number.isNaN(date.getTime())
    ? null
    : date.toISOString();
}

// ==========================================
// Normalize Individual Review
// ==========================================

function normalizeReview(
  review: WooStoreReview,
): ProductReview {
  return {
    id:
      review.id,

    productId:
      review.product_id,

    reviewer:
      normalizeReviewText(
        review.reviewer,
        120,
      ) || "Customer",

    content:
      normalizeReviewText(
        review.review,

        PRODUCT_REVIEW_CONFIG
          .maxReviewLength,
      ),

    rating:
      review.rating,

    verified:
      review.verified === true,

    date:
      normalizeReviewDate(
        review.date_created_gmt,
      ),
  };
}

// ==========================================
// Retrieve Paginated Reviews
// ==========================================

const retrieveReviewsPage = cache(
  async (
    productId: number,

    page: number,

    sort: ProductReviewSort,
  ): Promise<ProductReviewsResult> => {
    try {
      const response =
        await getWooProductReviews({
          productId,

          page,

          perPage:
            PRODUCT_REVIEW_CONFIG.pageSize,

          sort,
        });

      const seen =
        new Set<number>();

      const reviews =
        response.items
          .filter((item) => {
            if (
              seen.has(item.id)
            ) {
              return false;
            }

            seen.add(item.id);

            return true;
          })
          .map(normalizeReview);

      const hasNextPage =
        page < PRODUCT_REVIEW_CONFIG.maxPage &&
        (
          response.totalPages !== null
            ? page < response.totalPages
            : response.items.length ===
              PRODUCT_REVIEW_CONFIG.pageSize
        );

      return {
        status: "ready",

        data: {
          reviews,

          page,

          perPage:
            PRODUCT_REVIEW_CONFIG.pageSize,

          total:
            response.total,

          totalPages:
            response.totalPages,

          hasPreviousPage:
            page > 1,

          hasNextPage,

          sort,
        },
      };
    } catch {
      return {
        status: "unavailable",
      };
    }
  },
);

// ==========================================
// Public Review Page Service
// ==========================================

export function getProductReviews(
  query: ProductReviewQuery,
): Promise<ProductReviewsResult> {
  return retrieveReviewsPage(
    query.productId,

    query.page,

    query.sort,
  );
}

// ==========================================
// Normalize Parent Review Count
// ==========================================

export function getProductReviewCount(
  product: WooProduct,
): number | null {
  const value =
    product.review_count;

  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0
  )
    ? value
    : null;
}

// ==========================================
// Normalize Average Rating
// ==========================================

function getAverageRating(
  product: WooProduct,
): number | null {
  if (
    typeof product.average_rating !== "string" ||
    !product.average_rating.trim()
  ) {
    return null;
  }

  const rating =
    Number(
      product.average_rating,
    );

  return (
    Number.isFinite(rating) &&
    rating > 0 &&
    rating <= 5
  )
    ? rating
    : null;
}

// ==========================================
// Calculate Complete Rating Distribution
// ==========================================

function calculateRatingDistribution(
  reviews: WooStoreReview[],
): ProductRatingDistribution[] | null {
  const ratedReviews =
    reviews.filter(
      (review) =>
        review.rating >= 1 &&
        review.rating <= 5,
    );

  if (!ratedReviews.length) {
    return null;
  }

  return [5, 4, 3, 2, 1].map(
    (rating) => {
      const count =
        ratedReviews.filter(
          (review) =>
            review.rating === rating,
        ).length;

      return {
        rating,

        count,

        percentage:
          (
            count /
            ratedReviews.length
          ) * 100,
      };
    },
  );
}

// ==========================================
// Product Review Summary
// ==========================================

export async function getProductReviewSummary(
  product: WooProduct,
): Promise<ProductReviewSummary> {
  const reviewCount =
    getProductReviewCount(product);

  const summary:
    ProductReviewSummary = {
      averageRating:
        getAverageRating(product),

      reviewCount,

      distribution:
        null,
    };

  if (
    product.is_password_protected === true ||

    reviewCount === null ||

    reviewCount <= 0 ||

    reviewCount >
      PRODUCT_REVIEW_CONFIG.distributionLimit
  ) {
    return summary;
  }

  try {
    const response =
      await getWooProductReviews({
        productId:
          product.id,

        page: 1,

        perPage:
          PRODUCT_REVIEW_CONFIG
            .distributionLimit,

        sort: "latest",
      });

    const uniqueIds =
      new Set(
        response.items.map(
          (review) =>
            review.id,
        ),
      );

    const completeCollection =
      response.total !== null &&
      response.total === reviewCount &&
      response.items.length ===
        response.total &&
      uniqueIds.size ===
        response.items.length;

    if (completeCollection) {
      summary.distribution =
        calculateRatingDistribution(
          response.items,
        );
    }
  } catch {
    // Preserve the parent product's
    // known rating summary.
  }

  return summary;
}
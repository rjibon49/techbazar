import "server-only";

import { z } from "zod";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import {
  wooCommerceGet,
} from "./client";

import {
  CACHE_TAGS,
} from "@/lib/cache/tags";

import {
  getReviewSortParameters,
} from "@/lib/product-details/review-query";

import type {
  ProductReviewSort,
} from "@/lib/product-details/review-types";

// ==========================================
// WooCommerce Store Review Schema
// ==========================================

export const storeReviewSchema = z.object({
  id: z
    .number()
    .int()
    .positive(),

  product_id: z
    .number()
    .int()
    .positive(),

  reviewer: z.string(),

  review: z.string(),

  rating: z
    .number()
    .int()
    .min(0)
    .max(5),

  verified:
    z.boolean().optional(),

  date_created: z
    .string()
    .nullable()
    .optional(),

  date_created_gmt: z
    .string()
    .nullable()
    .optional(),
});

export const storeReviewsSchema =
  z.array(storeReviewSchema);

export type WooStoreReview =
  z.infer<typeof storeReviewSchema>;

// ==========================================
// Review Collection
// ==========================================

interface WooReviewCollection {
  items: WooStoreReview[];

  total: number | null;

  totalPages: number | null;
}

// ==========================================
// Review Query
// ==========================================

interface WooReviewQuery {
  productId: number;

  page: number;

  perPage: number;

  sort: ProductReviewSort;
}

// ==========================================
// Normalize Pagination Value
// ==========================================

function normalizePaginationValue(
  value: unknown,
): number | null {
  let parsed: number;

  if (typeof value === "number") {
    parsed = value;
  } else if (
    typeof value === "string" &&
    /^\d+$/.test(value)
  ) {
    parsed = Number(value);
  } else {
    return null;
  }

  return (
    Number.isSafeInteger(parsed) &&
    parsed >= 0
  )
    ? parsed
    : null;
}

// ==========================================
// Safe Object Property Access
// ==========================================

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

// ==========================================
// Resolve API Pagination Metadata
// ==========================================

function resolvePaginationMetadata(
  response: unknown,
): {
  total: number | null;
  totalPages: number | null;
} {
  if (!isRecord(response)) {
    return {
      total: null,

      totalPages: null,
    };
  }

  const pagination =
    isRecord(response.pagination)
      ? response.pagination
      : null;

  const meta =
    isRecord(response.meta)
      ? response.meta
      : null;

  // Support existing client pagination
  // metadata without accessing raw headers.

  const total =
    normalizePaginationValue(
      pagination?.total,
    ) ??
    normalizePaginationValue(
      response.total,
    ) ??
    normalizePaginationValue(
      meta?.total,
    );

  const totalPages =
    normalizePaginationValue(
      pagination?.totalPages,
    ) ??
    normalizePaginationValue(
      pagination?.total_pages,
    ) ??
    normalizePaginationValue(
      response.totalPages,
    ) ??
    normalizePaginationValue(
      response.total_pages,
    ) ??
    normalizePaginationValue(
      meta?.totalPages,
    ) ??
    normalizePaginationValue(
      meta?.total_pages,
    );

  return {
    total,

    totalPages,
  };
}

// ==========================================
// Retrieve WooCommerce Product Reviews
// ==========================================

export async function getWooProductReviews({
  productId,

  page,

  perPage,

  sort,
}: WooReviewQuery): Promise<WooReviewCollection> {
  "use cache";

  cacheLife({
    stale: 60,

    revalidate: 300,

    expire: 600,
  });

  cacheTag(
    CACHE_TAGS.PRODUCTS,
  );

  // ========================================
  // Validate Product Review Query
  // ========================================

  if (
    !Number.isSafeInteger(productId) ||
    productId <= 0 ||

    !Number.isSafeInteger(page) ||
    page < 1 ||
    page > 100 ||

    !Number.isSafeInteger(perPage) ||
    perPage < 1 ||
    perPage > 100
  ) {
    throw new Error(
      "Invalid product review query",
    );
  }

  // ========================================
  // Resolve Review Sorting
  // ========================================

  const sorting =
    getReviewSortParameters(
      sort,
    );

  // ========================================
  // Retrieve WooCommerce Reviews
  // ========================================

  const response =
    await wooCommerceGet(
      "products/reviews",
      {
        namespace: "store",

        params: {
          product_id:
            String(productId),

          page:
            String(page),

          per_page:
            String(perPage),

          orderby:
            sorting.orderby,

          order:
            sorting.order,
        },
      },
    );

  // ========================================
  // Validate WooCommerce Response
  // ========================================

  const parsed =
    storeReviewsSchema.safeParse(
      response.data,
    );

  if (!parsed.success) {
    throw new Error(
      "Invalid WooCommerce review response",
    );
  }

  // ========================================
  // Verify Product Review Scope
  // ========================================

  if (
    parsed.data.some(
      (review) =>
        review.product_id !== productId,
    )
  ) {
    throw new Error(
      "Unexpected review product scope",
    );
  }

  // ========================================
  // Resolve Pagination Metadata
  // ========================================

  const pagination =
    resolvePaginationMetadata(
      response,
    );

  let total =
    pagination.total;

  let totalPages =
    pagination.totalPages;

  // Calculate total pages only when
  // the authoritative total is available.

  if (
    totalPages === null &&
    total !== null
  ) {
    totalPages =
      Math.ceil(total / perPage);
  }

  // A short first page represents
  // the complete collection when the
  // upstream page size is respected.

  if (
    total === null &&
    totalPages === null &&
    page === 1 &&
    parsed.data.length < perPage
  ) {
    total =
      parsed.data.length;

    totalPages =
      total === 0
        ? 0
        : 1;
  }

  // ========================================
  // Return Validated Review Collection
  // ========================================

  return {
    items:
      parsed.data,

    total,

    totalPages,
  };
}
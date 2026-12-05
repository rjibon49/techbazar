import type {
  ProductReviewQuery,
  ProductReviewSort,
} from "./review-types";

// ==========================================
// Review Configuration
// ==========================================

export const PRODUCT_REVIEW_CONFIG = {
  pageSize: 10,

  maxPage: 100,

  defaultSort: "latest",

  distributionLimit: 100,

  maxReviewLength: 20000,
} as const;

// ==========================================
// Normalize Product Review Sort
// ==========================================

export function normalizeReviewSort(
  value: string | null | undefined,
): ProductReviewSort {
  switch (value) {
    case "latest":
    case "oldest":
    case "highest":
    case "lowest":
      return value;

    default:
      return "latest";
  }
}

// ==========================================
// Validate Positive Integer
// ==========================================

function parsePositiveInteger(
  value: string | null,
): number | null {
  if (
    !value ||
    !/^\d{1,15}$/.test(value)
  ) {
    return null;
  }

  const parsed =
    Number(value);

  return (
    Number.isSafeInteger(parsed) &&
    parsed > 0
  )
    ? parsed
    : null;
}

// ==========================================
// Parse Public Review Query
// ==========================================

export function parseProductReviewQuery(
  params: URLSearchParams,
): ProductReviewQuery | null {
  // Reject duplicate supported parameters.

  for (
    const key of [
      "product_id",
      "page",
      "sort",
    ]
  ) {
    if (
      params.getAll(key).length > 1
    ) {
      return null;
    }
  }

  const productId =
    parsePositiveInteger(
      params.get("product_id"),
    );

  if (productId === null) {
    return null;
  }

  const rawPage =
    params.get("page");

  const page =
    rawPage === null
      ? 1
      : parsePositiveInteger(rawPage);

  if (
    page === null ||
    page > PRODUCT_REVIEW_CONFIG.maxPage
  ) {
    return null;
  }

  const sort =
    normalizeReviewSort(
      params.get("sort"),
    );

  return {
    productId,

    page,

    sort,
  };
}

// ==========================================
// WooCommerce Sorting Parameters
// ==========================================

export function getReviewSortParameters(
  sort: ProductReviewSort,
): {
  orderby: "date" | "rating";

  order: "asc" | "desc";
} {
  switch (sort) {
    case "oldest":
      return {
        orderby: "date",

        order: "asc",
      };

    case "highest":
      return {
        orderby: "rating",

        order: "desc",
      };

    case "lowest":
      return {
        orderby: "rating",

        order: "asc",
      };

    default:
      return {
        orderby: "date",

        order: "desc",
      };
  }
}
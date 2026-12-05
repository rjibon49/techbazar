// ==========================================
// Review Sorting
// ==========================================

export type ProductReviewSort =
  | "latest"
  | "oldest"
  | "highest"
  | "lowest";

// ==========================================
// Normalized Product Review
// ==========================================

export interface ProductReview {
  id: number;

  productId: number;

  reviewer: string;

  content: string;

  rating: number;

  verified: boolean;

  date: string | null;
}

// ==========================================
// Rating Distribution
// ==========================================

export interface ProductRatingDistribution {
  rating: number;

  count: number;

  percentage: number;
}

// ==========================================
// Product Rating Summary
// ==========================================

export interface ProductReviewSummary {
  averageRating: number | null;

  reviewCount: number | null;

  distribution:
    ProductRatingDistribution[] | null;
}

// ==========================================
// Review Query
// ==========================================

export interface ProductReviewQuery {
  productId: number;

  page: number;

  sort: ProductReviewSort;
}

// ==========================================
// Paginated Review Result
// ==========================================

export interface ProductReviewsPage {
  reviews: ProductReview[];

  page: number;

  perPage: number;

  total: number | null;

  totalPages: number | null;

  hasPreviousPage: boolean;

  hasNextPage: boolean;

  sort: ProductReviewSort;
}

// ==========================================
// Review Service Result
// ==========================================

export type ProductReviewsResult =
  | {
      status: "ready";

      data: ProductReviewsPage;
    }
  | {
      status: "unavailable";
    };
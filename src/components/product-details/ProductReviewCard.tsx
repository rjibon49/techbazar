import {
  BadgeCheck,
} from "lucide-react";

import ProductReviewStars from
  "./ProductReviewStars";

import type {
  ProductReview,
} from "@/lib/product-details/review-types";

interface ProductReviewCardProps {
  review: ProductReview;
}

// ==========================================
// Format Review Date
// ==========================================

function formatReviewDate(
  value: string | null,
): string | null {
  if (!value) {
    return null;
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return null;
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      day: "numeric",

      month: "short",

      year: "numeric",

      timeZone: "Asia/Dhaka",
    },
  ).format(date);
}

export default function ProductReviewCard({
  review,
}: ProductReviewCardProps) {
  const initial =
    Array.from(
      review.reviewer.trim(),
    )[0]?.toUpperCase() ||
    "C";

  const dateLabel =
    formatReviewDate(
      review.date,
    );

  return (
    <article className="product-review-card">

      {/* Reviewer Information */}

      <div className="product-review-card-header">

        <div
          aria-hidden="true"

          className="product-review-avatar"
        >

          {initial}

        </div>

        <div className="min-w-0 flex-1">

          <div className="product-review-reviewer">

            {review.reviewer}

          </div>

          {review.verified && (

            <div className="product-review-verified">

              <BadgeCheck
                size={15}

                aria-hidden="true"
              />

              Verified buyer

            </div>

          )}

        </div>

        {dateLabel && review.date && (

          <time
            dateTime={review.date}

            className="product-review-date"
          >

            {dateLabel}

          </time>

        )}

      </div>

      {/* Individual Review Rating */}

      {review.rating > 0 && (

        <ProductReviewStars
          rating={review.rating}

          size={16}
        />

      )}

      {/* Safe Plain-Text Review */}

      {review.content && (

        <p className="product-review-content">

          {review.content}

        </p>

      )}

    </article>
  );
}
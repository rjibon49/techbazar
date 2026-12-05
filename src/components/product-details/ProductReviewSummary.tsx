import ProductReviewStars from
  "./ProductReviewStars";

import type {
  ProductReviewSummary as ReviewSummary,
} from "@/lib/product-details/review-types";

interface ProductReviewSummaryProps {
  summary: ReviewSummary;
}

export default function ProductReviewSummary({
  summary,
}: ProductReviewSummaryProps) {
  const {
    averageRating,

    reviewCount,

    distribution,
  } = summary;

  return (
    <div className="product-review-summary">

      {/* Average Product Rating */}

      <div className="product-review-average">

        {averageRating !== null ? (

          <>

            <div className="product-review-score">

              {averageRating.toFixed(1)}

              <span>/5</span>

            </div>

            <ProductReviewStars
              rating={averageRating}

              size={20}
            />

          </>

        ) : (

          <p className="text-base font-semibold">

            Not rated yet

          </p>

        )}

        <p className="text-sm text-muted">

          {reviewCount === null
            ? "Customer reviews"
            : `${reviewCount} ${reviewCount === 1 ? "review" : "reviews"}`}

        </p>

      </div>

      {/* Complete Rating Distribution */}

      {distribution && (

        <div className="product-rating-distribution">

          {distribution.map(
            (item) => (

              <div
                key={item.rating}

                className="product-rating-distribution-row"
              >

                <span className="text-sm">

                  {item.rating}

                </span>

                <ProductReviewStars
                  rating={1}

                  size={13}

                  className="product-rating-single-star"
                />

                <div
                  className="product-rating-bar"

                  role="meter"

                  aria-label={`${item.rating} star rating distribution`}

                  aria-valuemin={0}

                  aria-valuemax={100}

                  aria-valuenow={
                    Math.round(
                      item.percentage,
                    )
                  }
                >

                  <div
                    className="product-rating-bar-fill"

                    style={{
                      width:
                        `${item.percentage}%`,
                    }}
                  />

                </div>

                <span className="product-rating-count">

                  {item.count}

                </span>

              </div>

            ),
          )}

        </div>

      )}

    </div>
  );
}
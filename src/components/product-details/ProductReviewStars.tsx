import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

interface ProductReviewStarsProps {
  rating: number;

  size?: number;

  className?: string;
}

export default function ProductReviewStars({
  rating,

  size = 16,

  className,
}: ProductReviewStarsProps) {
  const safeRating =
    Number.isFinite(rating)
      ? Math.min(
          Math.max(rating, 0),
          5,
        )
      : 0;

  return (
    <div
      role="img"

      aria-label={`${safeRating.toFixed(1)} out of 5 stars`}

      className={cn(
        "inline-flex shrink-0 items-center gap-0.5",

        className,
      )}
    >

      {[1, 2, 3, 4, 5].map(
        (star) => {
          const fill =
            Math.min(
              Math.max(
                safeRating - star + 1,
                0,
              ),
              1,
            ) * 100;

          return (
            <span
              key={star}

              aria-hidden="true"

              className="relative inline-flex"
            >

              <Star
                size={size}

                className="text-slate-300"
              />

              <span
                className="absolute inset-y-0 left-0 overflow-hidden"

                style={{
                  width: `${fill}%`,
                }}
              >

                <Star
                  size={size}

                  fill="currentColor"

                  className="shrink-0 text-amber-500"
                />

              </span>

            </span>
          );
        },
      )}

    </div>
  );
}
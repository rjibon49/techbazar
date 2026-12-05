import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

interface ProductRatingProps {
  rating?: string | number;

  reviewCount?: number;

  className?: string;
}

export default function ProductRating({
  rating = 0,

  reviewCount = 0,

  className,
}: ProductRatingProps) {
  const parsed = Number(rating);

  const value = Number.isFinite(parsed)
    ? Math.min(
        Math.max(parsed, 0),
        5,
      )
    : 0;

  const count =
    Number.isSafeInteger(reviewCount) &&
    reviewCount > 0
      ? reviewCount
      : 0;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5",
        className,
      )}
      aria-label={`${value.toFixed(1)} out of 5 stars, ${count} reviews`}
    >
      <div
        className="flex items-center gap-0.5"
        aria-hidden="true"
      >
        {Array.from(
          { length: 5 },
          (_, index) => {
            const fill = Math.min(
              Math.max(value - index, 0),
              1,
            ) * 100;

            return (
              <span
                key={index}
                className="relative inline-flex"
              >
                <Star
                  size={13}
                  className="text-slate-300"
                />

                <span
                  className="absolute inset-y-0 left-0 overflow-hidden"
                  style={{
                    width: `${fill}%`,
                  }}
                >
                  <Star
                    size={13}
                    className="max-w-none fill-amber-400 text-amber-400"
                  />
                </span>
              </span>
            );
          },
        )}
      </div>

      <span className="text-[11px] text-muted">
        ({count})
      </span>
    </div>
  );
}
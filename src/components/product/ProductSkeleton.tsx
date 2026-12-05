import { cn } from "@/lib/utils";

interface ProductSkeletonProps {
  className?: string;
}

export default function ProductSkeleton({
  className,
}: ProductSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-surface",
        "motion-safe:animate-pulse",
        className,
      )}
    >
      <div className="aspect-square bg-slate-100" />

      <div className="space-y-3 p-4">

        <div className="h-2.5 w-1/2 rounded bg-slate-200" />

        <div className="h-3 w-full rounded bg-slate-200" />

        <div className="h-3 w-3/4 rounded bg-slate-200" />

        <div className="h-3 w-20 rounded bg-slate-200" />

        <div className="h-5 w-24 rounded bg-slate-200" />

        <div className="h-3 w-16 rounded bg-slate-200" />

        <div className="h-9 w-full rounded bg-slate-200" />

      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 12,
}: {
  count?: number;
}) {
  const safeCount = Number.isFinite(count)
    ? Math.min(Math.max(Math.floor(count), 1), 48)
    : 12;

  return (
    <div
      role="status"
      aria-label="Loading products"
      className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6"
    >
      {Array.from(
        { length: safeCount },
        (_, index) => (
          <ProductSkeleton
            key={index}
          />
        ),
      )}
    </div>
  );
}
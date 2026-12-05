export default function ProductReviewsLoading() {
  return (
    <div
      role="status"

      aria-label="Loading customer reviews"

      className="space-y-6"
    >

      {Array.from(
        { length: 3 },

        (_, index) => (

          <div
            key={index}

            aria-hidden="true"

            className="space-y-4 border-b border-border pb-6 motion-safe:animate-pulse"
          >

            <div className="flex items-center gap-3">

              <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200" />

              <div className="flex-1 space-y-2">

                <div className="h-4 w-32 max-w-full rounded bg-slate-200" />

                <div className="h-3 w-24 rounded bg-slate-100" />

              </div>

            </div>

            <div className="h-4 w-28 rounded bg-slate-100" />

            <div className="space-y-2">

              <div className="h-4 w-full rounded bg-slate-100" />

              <div className="h-4 w-4/5 rounded bg-slate-100" />

            </div>

          </div>

        ),
      )}

    </div>
  );
}
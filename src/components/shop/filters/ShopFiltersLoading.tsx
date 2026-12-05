export default function ShopFiltersLoading() {
  return (
    <section
      role="status"
      aria-label="Loading product filters"
      className="rounded-lg border border-border bg-surface p-4"
    >

      <div
        aria-hidden="true"
        className="mb-5 h-5 w-36 rounded bg-slate-200 motion-safe:animate-pulse"
      />

      {Array.from(
        { length: 3 },
        (_, groupIndex) => (

          <div
            key={groupIndex}
            aria-hidden="true"
            className="border-t border-border py-4"
          >

            <div className="mb-4 h-4 w-24 rounded bg-slate-200 motion-safe:animate-pulse" />

            <div className="space-y-3">

              {Array.from(
                { length: 4 },
                (_, itemIndex) => (

                  <div
                    key={itemIndex}
                    className="flex items-center gap-2 motion-safe:animate-pulse"
                  >

                    <div className="h-4 w-4 rounded bg-slate-200" />

                    <div className="h-3 flex-1 rounded bg-slate-100" />

                    <div className="h-3 w-6 rounded bg-slate-100" />

                  </div>

                ),
              )}

            </div>

          </div>

        ),
      )}

    </section>
  );
}
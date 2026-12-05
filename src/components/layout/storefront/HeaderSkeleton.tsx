import Container from
  "@/components/layout/Container";

export default function HeaderSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="border-b border-border bg-surface motion-safe:animate-pulse"
    >

      {/* Desktop Top Bar */}

      <div className="hidden h-9 border-b border-border/50 lg:block">

        <Container className="flex h-full items-center justify-between">

          <div className="h-3 w-40 rounded bg-slate-200" />

          <div className="h-3 w-32 rounded bg-slate-200" />

        </Container>

      </div>

      {/* Desktop Main Header */}

      <div className="hidden lg:block">

        <Container className="flex min-h-[88px] items-center gap-8 py-5">

          <div className="h-10 w-44 shrink-0 rounded bg-slate-200" />

          <div className="h-12 min-w-0 flex-1 rounded-md bg-slate-100" />

          <div className="flex shrink-0 gap-4">

            {Array.from(
              { length: 3 },
              (_, index) => (
                <div
                  key={index}
                  className="h-10 w-10 rounded bg-slate-200"
                />
              ),
            )}

          </div>

        </Container>

        <div className="h-12 bg-secondary">

          <Container className="flex h-full items-center gap-5">

            <div className="h-full w-[260px] bg-primary/70" />

            {Array.from(
              { length: 4 },
              (_, index) => (
                <div
                  key={index}
                  className="h-3 w-16 rounded bg-white/20"
                />
              ),
            )}

          </Container>

        </div>

      </div>

      {/* Mobile Header */}

      <div className="lg:hidden">

        <Container className="px-3">

          <div className="flex min-h-16 items-center gap-3">

            <div className="h-8 w-8 rounded bg-slate-200" />

            <div className="h-8 w-28 rounded bg-slate-200" />

            <div className="flex-1" />

            <div className="h-8 w-8 rounded bg-slate-200" />

            <div className="h-8 w-8 rounded bg-slate-200" />

          </div>

          <div className="pb-3">

            <div className="h-12 w-full rounded-md bg-slate-100" />

          </div>

        </Container>

      </div>

    </div>
  );
}
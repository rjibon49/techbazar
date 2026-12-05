import Container from
  "@/components/layout/Container";

export default function FooterSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="bg-slate-900 motion-safe:animate-pulse"
    >

      <Container className="py-10 md:py-14">

        <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-5">

          {Array.from(
            { length: 5 },
            (_, index) => (

              <div
                key={index}
                className="space-y-4"
              >

                <div className="h-5 w-24 max-w-full rounded bg-slate-700" />

                <div className="h-3 w-full rounded bg-slate-800" />

                <div className="h-3 w-3/4 rounded bg-slate-800" />

                <div className="h-3 w-2/3 rounded bg-slate-800" />

                <div className="h-3 w-4/5 rounded bg-slate-800" />

              </div>

            ),
          )}

        </div>

      </Container>

      <div className="border-t border-slate-800">

        <Container className="py-5">

          <div className="h-3 w-56 max-w-full rounded bg-slate-700" />

        </Container>

      </div>

    </div>
  );
}
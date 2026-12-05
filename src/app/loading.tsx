import Container from
  "@/components/layout/Container";

import Spinner from
  "@/components/ui/Spinner";

export default function LoadingPage() {
  return (
    <Container className="py-16">

      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4">

        <Spinner
          size="lg"
          label="Loading page"
        />

        <p className="text-sm text-muted">

          Loading...

        </p>

      </div>

    </Container>
  );
}
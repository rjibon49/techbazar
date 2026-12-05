import Link from "next/link";

import {
  Search,
  ArrowLeft,
} from "lucide-react";

import Container from
  "@/components/layout/Container";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-[65vh] items-center">

      <Container
        size="narrow"
        className="py-12 text-center"
      >

        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">

          <Search
            size={38}
            strokeWidth={1.5}
          />

        </div>

        <p className="text-7xl font-bold tracking-tight text-primary md:text-9xl">

          404

        </p>

        <h1 className="mt-4 text-2xl font-bold text-foreground">

          Page Not Found

        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">

          The page you are looking for may have
          been removed or is no longer available.

        </p>

        <Link
          href="/"
          className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 font-semibold text-primary-foreground"
        >

          <ArrowLeft size={17} />

          Back to Homepage

        </Link>

      </Container>

    </main>
  );
}
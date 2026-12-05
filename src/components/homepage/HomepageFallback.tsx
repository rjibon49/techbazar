import Link from "next/link";

import {
  PackageSearch,
  Search,
} from "lucide-react";

import Container from
  "@/components/layout/Container";

interface HomepageFallbackProps {
  reason?: "empty" | "unavailable";
}

export default function HomepageFallback({
  reason = "empty",
}: HomepageFallbackProps) {
  const unavailable =
    reason === "unavailable";

  return (
    <section
      aria-labelledby="homepage-fallback-title"
      className="py-12 md:py-20"
    >
      <Container>

        <div className="mx-auto flex max-w-2xl flex-col items-center rounded-xl border border-border bg-surface px-6 py-12 text-center">

          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">

            <PackageSearch
              size={32}
              aria-hidden="true"
            />

          </div>

          <h2
            id="homepage-fallback-title"
            className="text-xl font-bold text-foreground md:text-2xl"
          >
            {unavailable
              ? "Welcome to TechBazar"
              : "Explore TechBazar"}
          </h2>

          <p className="mt-3 max-w-md text-sm leading-6 text-muted">

            {unavailable
              ? "Some storefront content is temporarily unavailable. You can still try searching for your favorite products."
              : "Our featured storefront content is currently being updated. Explore our product collection using search."}

          </p>

          <Link
            href="/search"
            prefetch={false}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:opacity-90"
          >

            <Search
              size={18}
              aria-hidden="true"
            />

            Search Products

          </Link>

        </div>

      </Container>
    </section>
  );
}
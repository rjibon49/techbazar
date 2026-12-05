import Link from "next/link";

import {
  PackageSearch,
  ArrowLeft,
  House,
} from "lucide-react";

import Container from
  "@/components/layout/Container";

export default function ProductNotFound() {
  return (
    <Container className="py-12 md:py-20">

      <div className="mx-auto flex max-w-xl flex-col items-center rounded-xl border border-border bg-surface p-8 text-center">

        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">

          <PackageSearch
            size={38}
            aria-hidden="true"
          />

        </div>

        <p className="text-sm font-semibold text-primary">

          404

        </p>

        <h1 className="mt-2 text-2xl font-bold">

          Product not found

        </h1>

        <p className="mt-3 text-sm leading-6 text-muted">

          The product you are looking for
          may have been moved, renamed,
          hidden or removed.

        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">

          <Link
            href="/shop"
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white"
          >

            <ArrowLeft
              size={16}
              aria-hidden="true"
            />

            Browse Products

          </Link>

          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-md border border-border px-5 py-3 text-sm font-semibold"
          >

            <House
              size={16}
              aria-hidden="true"
            />

            Homepage

          </Link>

        </div>

      </div>

    </Container>
  );
}
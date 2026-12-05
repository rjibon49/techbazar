import Link from "next/link";

import {
  AlertCircle,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

import Container from
  "@/components/layout/Container";

interface ProductDetailsUnavailableProps {
  retryHref: string;
}

export default function ProductDetailsUnavailable({
  retryHref,
}: ProductDetailsUnavailableProps) {
  return (
    <Container className="py-12 md:py-20">

      <div
        role="alert"
        className="mx-auto flex max-w-xl flex-col items-center rounded-xl border border-border bg-surface p-8 text-center"
      >

        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">

          <AlertCircle
            size={32}
            aria-hidden="true"
          />

        </div>

        <h1 className="text-xl font-bold md:text-2xl">

          Unable to load product

        </h1>

        <p className="mt-3 text-sm leading-6 text-muted">

          Product information is temporarily
          unavailable. Please try again.

        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">

          <a
            href={retryHref}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white"
          >

            <RefreshCw
              size={16}
              aria-hidden="true"
            />

            Try Again

          </a>

          <Link
            href="/shop"
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-md border border-border px-5 py-3 text-sm font-semibold"
          >

            <ArrowLeft
              size={16}
              aria-hidden="true"
            />

            Back to Shop

          </Link>

        </div>

      </div>

    </Container>
  );
}
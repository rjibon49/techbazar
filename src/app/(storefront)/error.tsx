"use client";

import Link from "next/link";

import {
  AlertCircle,
  RefreshCw,
  Home,
} from "lucide-react";

interface StorefrontErrorProps {
  error: Error & {
    digest?: string;
  };

  reset: () => void;
}

export default function StorefrontError({
  reset,
}: StorefrontErrorProps) {
  return (
    <section className="flex min-h-[60vh] items-center justify-center px-4 py-12">

      <div
        role="alert"
        className="w-full max-w-lg rounded-xl border border-border bg-surface p-8 text-center"
      >

        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">

          <AlertCircle
            size={32}
            aria-hidden="true"
          />

        </div>

        <h1 className="text-2xl font-bold text-foreground">

          Something went wrong

        </h1>

        <p className="mt-3 text-sm leading-6 text-muted">

          We could not load this part of the
          storefront. Please try again.

        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">

          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:opacity-90"
          >

            <RefreshCw
              size={16}
              aria-hidden="true"
            />

            Try Again

          </button>

          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-3 text-sm font-semibold"
          >

            <Home
              size={16}
              aria-hidden="true"
            />

            Homepage

          </Link>

        </div>

      </div>

    </section>
  );
}
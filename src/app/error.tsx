"use client";

import Link from "next/link";

import ErrorState from
  "@/components/shared/ErrorState";

import Container from
  "@/components/layout/Container";

interface ErrorPageProps {
  error: Error & {
    digest?: string;
  };

  reset: () => void;
}

export default function ErrorPage({
  reset,
}: ErrorPageProps) {
  return (
    <main className="flex min-h-[60vh] items-center">

      <Container size="narrow">

        <ErrorState
          title="Unable to load this page"
          description="Something unexpected happened. Please try again or return to the homepage."
          onRetry={reset}
        />

        <div className="mt-5 text-center">

          <Link
            href="/"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Return to Homepage
          </Link>

        </div>

      </Container>

    </main>
  );
}
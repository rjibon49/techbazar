import { Suspense } from "react";

import { connection } from "next/server";

import { notFound } from "next/navigation";

import { env } from "@/config/env";

import Container from
  "@/components/layout/Container";

import Breadcrumb from
  "@/components/shared/Breadcrumb";

import Pagination from
  "@/components/shared/Pagination";

import UIPlayground from "./UIPlayground";

interface TestUIPageProps {
  searchParams: Promise<{
    page?: string | string[];
  }>;
}

async function TestUIContent({
  searchParams,
}: TestUIPageProps) {
  await connection();

  if (env.APP_ENV !== "development") {
    notFound();
  }

  const params = await searchParams;

  const currentPage =
    typeof params.page === "string"
      ? Number(params.page)
      : 1;

  return (
    <main className="min-h-screen bg-background">

      <Container className="py-8">

        <Breadcrumb
          items={[
            {
              label: "UI Components",
            },
          ]}
        />

        <div className="mb-8">

          <h1 className="text-3xl font-bold text-foreground">

            TechBazar Advanced UI

          </h1>

          <p className="mt-2 text-sm text-muted">

            Phase 5.4 — Advanced components
            and error handling foundation.

          </p>

        </div>

        <UIPlayground />

        <section className="mt-8 rounded-xl border border-border bg-surface p-6">

          <h2 className="text-xl font-bold">

            Pagination Component

          </h2>

          <Pagination
            currentPage={currentPage}
            totalPages={90}
            basePath="/test-ui"
          />

        </section>

      </Container>

    </main>
  );
}

export default function TestUIPage(
  props: TestUIPageProps,
) {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center">
          Loading UI components...
        </div>
      }
    >
      <TestUIContent {...props} />
    </Suspense>
  );
}
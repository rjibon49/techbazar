import { Suspense } from "react";

import { connection } from "next/server";

import { notFound } from "next/navigation";

import { env } from "@/config/env";

import Header from
  "@/components/layout/header/Header";

import Container from
  "@/components/layout/Container";

import {
  ProductGridSkeleton,
} from "@/components/product/ProductSkeleton";

async function HeaderTestContent() {
  await connection();

  if (env.APP_ENV !== "development") {
    notFound();
  }

  return (
    <>

      <Header />

      <main className="min-h-screen bg-background">

        <Container className="py-10">

          <div className="mb-8 rounded-lg border border-border bg-surface p-6">

            <h1 className="text-3xl font-bold text-foreground">

              TechBazar Header Preview

            </h1>

            <p className="mt-3 text-sm text-muted">

              Phase 6.1 — Dynamic branding,
              announcement bar, top navigation
              and main header.

            </p>

          </div>

          <ProductGridSkeleton count={12} />

        </Container>

      </main>

    </>
  );
}

export default function HeaderTestPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center">
          Loading storefront header...
        </div>
      }
    >

      <HeaderTestContent />

    </Suspense>
  );
}
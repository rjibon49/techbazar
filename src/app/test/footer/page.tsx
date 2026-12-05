import { Suspense } from "react";

import { connection } from "next/server";

import { notFound } from "next/navigation";

import { env } from "@/config/env";

import Header from
  "@/components/layout/header/Header";

import Footer from
  "@/components/layout/footer/Footer";

import Container from
  "@/components/layout/Container";

import Section from
  "@/components/layout/Section";

import ProductGrid from
  "@/components/product/ProductGrid";

import ErrorState from
  "@/components/shared/ErrorState";

import {
  ProductGridSkeleton,
} from "@/components/product/ProductSkeleton";

import {
  getLatestProducts,
} from "@/lib/woocommerce/products";

// ==========================================
// Latest Product Preview
// ==========================================

async function LatestProductPreview() {
  const products = await getLatestProducts(12)
    .catch(() => null);

  if (products === null) {
    return (
      <ErrorState
        title="Unable to load products"
        description="Check the WooCommerce API connection."
      />
    );
  }

  return (
    <ProductGrid
      products={products}
      desktopColumns={6}
      tabletColumns={3}
      mobileColumns={2}
      eagerCount={2}
    />
  );
}

// ==========================================
// Footer Test Content
// ==========================================

async function FooterTestContent() {
  await connection();

  if (env.APP_ENV !== "development") {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">

      {/* Storefront Header */}

      <Suspense
        fallback={
          <div className="h-24 animate-pulse border-b border-border bg-surface" />
        }
      >
        <Header />
      </Suspense>

      {/* Main Content */}

      <main className="flex-1">

        <Container className="py-8">

          <div className="rounded-xl border border-border bg-surface p-6">

            <h1 className="text-2xl font-bold text-foreground md:text-3xl">

              TechBazar Storefront Preview

            </h1>

            <p className="mt-3 text-sm leading-6 text-muted">

              Phase 6.6 — Dynamic footer,
              existing storefront header,
              and real WooCommerce products.

            </p>

          </div>

        </Container>

        {/* Latest Products */}

        <Section
          title="Latest Products"
          subtitle="Live WooCommerce product catalog"
        >

          <Suspense
            fallback={
              <ProductGridSkeleton
                count={12}
              />
            }
          >

            <LatestProductPreview />

          </Suspense>

        </Section>

      </main>

      {/* Dynamic Storefront Footer */}

      <Suspense
        fallback={
          <div className="h-64 animate-pulse bg-slate-900" />
        }
      >

        <Footer />

      </Suspense>

    </div>
  );
}

// ==========================================
// Footer Test Page
// ==========================================

export default function FooterTestPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-12">

          Loading storefront preview...

        </Container>
      }
    >

      <FooterTestContent />

    </Suspense>
  );
}
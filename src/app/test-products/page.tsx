import { Suspense } from "react";

import { connection } from "next/server";

import { notFound } from "next/navigation";

import { env } from "@/config/env";

import Container from
  "@/components/layout/Container";

import Section from
  "@/components/layout/Section";

import ProductCard from
  "@/components/product/ProductCard";

import ProductGrid from
  "@/components/product/ProductGrid";

import ProductCarousel from
  "@/components/product/ProductCarousel";

import {
  ProductGridSkeleton,
} from "@/components/product/ProductSkeleton";

import EmptyState from
  "@/components/shared/EmptyState";

import {
  getLatestProducts,
  getSaleProducts,
  getFeaturedProducts,
} from "@/lib/woocommerce/products";

async function ProductTestContent() {
  await connection();

  if (env.APP_ENV !== "development") {
    notFound();
  }

  const [
    latestResult,
    saleResult,
    featuredResult,
  ] = await Promise.allSettled([
    getLatestProducts(12),

    getSaleProducts(12),

    getFeaturedProducts(12),
  ]);

  const sections = [
    {
      title: "Latest Products",

      subtitle:
        "Real product grid from WooCommerce",

      result: latestResult,

      layout: "grid",
    },

    {
      title: "Sale Products",

      subtitle:
        "Discount badges and sale pricing",

      result: saleResult,

      layout: "carousel",
    },

    {
      title: "Featured Products",

      subtitle:
        "Products marked as featured in WooCommerce",

      result: featuredResult,

      layout: "carousel",
    },
  ] as const;

  return (
    <main className="min-h-screen bg-background">

      <Container className="py-8">

        <div className="rounded-xl border border-border bg-surface p-6">

          <h1 className="text-3xl font-bold text-foreground">
            TechBazar Product Components
          </h1>

          <p className="mt-2 text-sm text-muted">
            Phase 5.2–5.3 — Real WooCommerce
            product card, grid and carousel testing.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">

            {sections.map((section) => (

              <div
                key={section.title}
                className="rounded-lg border border-border p-4"
              >

                <p className="text-xs text-muted">
                  {section.title}
                </p>

                <p className="mt-2 text-2xl font-bold text-primary">
                  {section.result.status ===
                  "fulfilled"
                    ? section.result.value.length
                    : "Failed"}
                </p>

              </div>

            ))}

          </div>

        </div>

      </Container>

      {sections.map((section) => (

        <Section
          key={section.title}
          title={section.title}
          subtitle={section.subtitle}
        >

          {section.result.status ===
          "rejected" ? (

            <EmptyState
              title="Unable to load products"
              description="Check the WooCommerce health API and server logs."
            />

          ) : section.result.value.length === 0 ? (

            <EmptyState
              title="No products available"
              description="Configure products in the WooCommerce dashboard."
            />

          ) : section.layout === "grid" ? (

            <ProductGrid
              products={section.result.value}
              desktopColumns={6}
              tabletColumns={3}
              mobileColumns={2}
              eagerCount={2}
            />

          ) : (

            <ProductCarousel
              desktopColumns={6}
              tabletColumns={3}
              mobileColumns={2}
            >

              {section.result.value.map(
                (product) => (

                  <ProductCard
                    key={product.id}
                    product={product}
                  />

                ),
              )}

            </ProductCarousel>

          )}

        </Section>

      ))}

    </main>
  );
}

export default function ProductTestPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-10">

          <ProductGridSkeleton count={12} />

        </Container>
      }
    >
      <ProductTestContent />
    </Suspense>
  );
}
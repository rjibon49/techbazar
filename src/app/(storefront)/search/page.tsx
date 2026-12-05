import type { Metadata } from "next";

import { Suspense } from "react";

import { connection } from "next/server";

import {
  Search,
} from "lucide-react";

import Container from
  "@/components/layout/Container";

import Breadcrumb from
  "@/components/shared/Breadcrumb";

import Pagination from
  "@/components/shared/Pagination";

import EmptyState from
  "@/components/shared/EmptyState";

import ErrorState from
  "@/components/shared/ErrorState";

import ProductGrid from
  "@/components/product/ProductGrid";

import {
  ProductGridSkeleton,
} from "@/components/product/ProductSkeleton";

import SearchResultForm from
  "@/components/search/SearchResultForm";

import {
  searchProducts,
} from "@/lib/search/service";

import {
  normalizeSearchQuery,
  searchPageSchema,
  SEARCH_CONFIG,
  isPotentialSku,
} from "@/lib/search/schemas";

import type {
  WooProduct,
  WooPaginatedResponse,
} from "@/types/woocommerce";

export const metadata: Metadata = {
  title: "Search Products",

  description:
    "Search electronics and technology products at TechBazar.",

  robots: {
    index: false,

    follow: true,
  },
};

interface SearchPageProps {
  searchParams: Promise<{
    q?: string | string[];

    page?: string | string[];

    mode?: string | string[];
  }>;
}

async function SearchPageContent({
  searchParams,
}: SearchPageProps) {
  await connection();

  const params = await searchParams;

  const query = normalizeSearchQuery(
    params.q,
  );

  const parsedPage =
    searchPageSchema.safeParse(
      params.page ?? "1",
    );

  const page = parsedPage.success
    ? parsedPage.data
    : 1;

  const mode =
    params.mode === "sku"
      ? "sku"
      : "text";

  let results:
    | WooPaginatedResponse<WooProduct>
    | null = null;

  let failed = false;

  if (query) {
    try {
      // Direct search navigation also supports
      // an exact SKU lookup on the first page.

      if (
        mode === "text" &&
        page === 1 &&
        isPotentialSku(query)
      ) {
        const skuResult =
          await searchProducts(query, {
            mode: "sku",

            perPage:
              SEARCH_CONFIG.resultsPerPage,
          }).catch(() => null);

        const exactMatches =
          skuResult?.items.filter(
            (product) =>
              product.sku?.toLowerCase() ===
              query.toLowerCase(),
          ) ?? [];

        if (exactMatches.length) {
          results = {
            items: exactMatches,

            total: exactMatches.length,

            totalPages: 1,
          };
        }
      }

      if (!results) {
        results = await searchProducts(
          query,
          {
            page,

            mode,

            perPage:
              SEARCH_CONFIG.resultsPerPage,
          },
        );
      }
    } catch {
      failed = true;
    }
  }

  return (
    <main className="min-h-[70vh] bg-background">

      <Container className="py-6 md:py-8">

        <Breadcrumb
          items={[
            {
              label: "Search",
            },
          ]}
        />

        <section className="mb-8 rounded-lg border border-border bg-surface p-5 md:p-6">

          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Search Products
          </h1>

          <div className="mt-5">

            <SearchResultForm
              key={`${query}-${mode}`}
              query={query ?? ""}
              mode={mode}
            />

          </div>

          {query && !failed && results && (
            <p className="mt-4 text-sm text-muted">

              {results.total !== null
                ? `${results.total} products found`
                : `${results.items.length} products on this page`}

              {" for "}

              <strong className="text-foreground">

                &quot;{query}&quot;

              </strong>

            </p>
          )}

        </section>

        {!query ? (

          <EmptyState
            title="What are you looking for?"
            description="Enter a product name or SKU using the search form above."
            icon={<Search size={30} />}
          />

        ) : failed ? (

          <ErrorState
            title="Search temporarily unavailable"
            description="Please submit your search again."
          />

        ) : !results?.items.length ? (

          <EmptyState
            title="No products found"
            description="Try another product name or SKU."
            actionText="Back to Homepage"
            actionUrl="/"
          />

        ) : (

          <>

            <ProductGrid
              products={results.items}
              desktopColumns={6}
              tabletColumns={3}
              mobileColumns={2}
              eagerCount={2}
            />

            <Pagination
              currentPage={page}
              totalPages={results.totalPages ?? 1}
              basePath="/search"
              searchParams={{
                q: query,

                mode,
              }}
            />

          </>

        )}

      </Container>

    </main>
  );
}

export default function SearchPage(
  props: SearchPageProps,
) {
  return (
    <Suspense
      fallback={
        <Container className="py-10">
          <ProductGridSkeleton count={12} />
        </Container>
      }
    >
      <SearchPageContent {...props} />
    </Suspense>
  );
}
import type { Metadata } from "next";

import { Suspense } from "react";

import { notFound } from "next/navigation";

import Container from
  "@/components/layout/Container";

import BrandBreadcrumb from
  "@/components/brand/BrandBreadcrumb";

import BrandHeader from
  "@/components/brand/BrandHeader";

import BrandSidebar from
  "@/components/brand/BrandSidebar";

import ShopHeader from
  "@/components/shop/ShopHeader";

import ShopLayout from
  "@/components/shop/ShopLayout";

import ShopProductListing from
  "@/components/shop/ShopProductListing";

import ShopEmptyState from
  "@/components/shop/ShopEmptyState";

import ShopFilterDrawer from
  "@/components/shop/ShopFilterDrawer";

import BreadcrumbJsonLd from
  "@/components/seo/BreadcrumbJsonLd";

import {
  ShopSidebarLoading,
  ShopProductsLoading,
} from "@/components/shop/ShopLoading";

import {
  getBrandArchive,
} from "@/lib/brand/service";

import {
  parseShopQuery,
  buildShopUrl,
} from "@/lib/shop/query";

import {
  createEmptyShopFilters,
  countShopFilters,
} from "@/lib/shop/filters/query";

import {
  buildArchiveMetadata,
  buildUnavailableArchiveMetadata,
} from "@/lib/seo/archive-metadata";

import {
  getShopRequestProducts,
  getValidatedShopQuery,
} from "@/lib/shop/request-data";

import type {
  ShopSearchParams,
  ShopQuery,
} from "@/lib/shop/types";

// ==========================================
// Route Props
// ==========================================

interface BrandPageProps {
  params: Promise<{
    slug: string;
  }>;

  searchParams:
    Promise<ShopSearchParams>;
}

// ==========================================
// Normalize Fixed Brand Archive Query
// ==========================================

async function resolveBrandQuery(
  params: ShopSearchParams,
): Promise<ShopQuery> {
  const parsed =
    parseShopQuery(params);

  // A fixed brand archive must not
  // contain unrelated brand filters.

  const normalized: ShopQuery = {
    ...parsed,

    filters: {
      ...(
        parsed.filters ??
        createEmptyShopFilters()
      ),

      brandIds: [],
    },
  };

  // Validate supported attribute
  // taxonomies and selected terms.

  return getValidatedShopQuery(
    normalized,
  );
}

// ==========================================
// Dynamic SEO Metadata
// ==========================================

export async function generateMetadata({
  params,

  searchParams,
}: BrandPageProps): Promise<Metadata> {
  try {
    const [
      routeParams,
      urlParams,
    ] = await Promise.all([
      params,

      searchParams,
    ]);

    // ======================================
    // Resolve Brand Archive
    // ======================================

    const archive =
      await getBrandArchive(
        routeParams.slug,
      );

    if (archive.status !== "ready") {
      return buildUnavailableArchiveMetadata(
        "Product Brand",
      );
    }

    const brand =
      archive.brand;

    // ======================================
    // Resolve Validated Product Query
    // ======================================

    const query =
      await resolveBrandQuery(
        urlParams,
      );

    // ======================================
    // Retrieve Collection Status
    // ======================================

    const result =
      await getShopRequestProducts(
        query,

        {
          brandId: brand.id,
        },
      );

    // ======================================
    // Generate Archive Metadata
    // ======================================

    return buildArchiveMetadata({
      title:
        `${brand.name} Products`,

      description:
        brand.description ||
        `Explore ${brand.name} products at TechBazar. Browse our available product collection.`,

      basePath:
        brand.href,

      query,

      resultStatus:
        result.status,

      image:
        brand.image,
    });
  } catch {
    return buildUnavailableArchiveMetadata(
      "Product Brand",
    );
  }
}

// ==========================================
// Brand Page Loading
// ==========================================

function BrandPageLoading() {
  return (
    <div className="shop-page brand-page">

      <Container className="py-6 md:py-8">

        {/* Breadcrumb Skeleton */}

        <div
          aria-hidden="true"
          className="mb-5 h-4 w-52 max-w-full rounded bg-slate-200 motion-safe:animate-pulse"
        />

        {/* Brand Header Skeleton */}

        <div
          aria-hidden="true"
          className="brand-archive-header motion-safe:animate-pulse"
        >

          <div className="brand-archive-logo bg-slate-100" />

          <div className="min-w-0 flex-1 space-y-3">

            <div className="h-8 w-52 max-w-full rounded bg-slate-200" />

            <div className="h-4 w-80 max-w-full rounded bg-slate-100" />

          </div>

        </div>

        {/* Shop Layout Skeleton */}

        <ShopLayout
          sidebar={
            <ShopSidebarLoading />
          }

          mobileFilters={
            <div
              aria-hidden="true"
              className="h-10 w-28 rounded-md bg-slate-200 motion-safe:animate-pulse"
            />
          }
        >

          <ShopProductsLoading />

        </ShopLayout>

      </Container>

    </div>
  );
}

// ==========================================
// Brand Page Content
// ==========================================

async function BrandPageContent({
  params,

  searchParams,
}: BrandPageProps) {
  const [
    routeParams,

    urlParams,
  ] = await Promise.all([
    params,

    searchParams,
  ]);

  // ========================================
  // Resolve Brand Archive
  // ========================================

  const result =
    await getBrandArchive(
      routeParams.slug,
    );

  // ========================================
  // Brand Not Found
  // ========================================

  if (result.status === "not_found") {
    notFound();
  }

  // ========================================
  // Brand API Unavailable
  // ========================================

  if (result.status === "unavailable") {
    return (
      <Container className="py-8">

        <ShopHeader
          title="Product Brand"

          description=""
        />

        <ShopEmptyState
          unavailable

          retryHref={
            `/product-brand/${encodeURIComponent(
              routeParams.slug,
            )}`
          }
        />

      </Container>
    );
  }

  // ========================================
  // Defensive Type Narrowing
  // ========================================

  if (result.status !== "ready") {
    return null;
  }

  const { brand } =
    result;

  // ========================================
  // Resolve Shared Validated Query
  // ========================================

  const query =
    await resolveBrandQuery(
      urlParams,
    );

  // ========================================
  // Generate Stable Listing Key
  // ========================================

  const listingKey =
    buildShopUrl(
      query,

      brand.href,
    );

  const activeCount =
    countShopFilters(
      query.filters,
    );

  // ========================================
  // Brand Archive Rendering
  // ========================================

  return (
    <div className="shop-page brand-page">

      {/* Breadcrumb Structured Data */}

      <BreadcrumbJsonLd
        items={[
          {
            name: "Home",

            href: "/",
          },

          {
            name: "Shop",

            href: "/shop",
          },

          {
            name: brand.name,

            href: brand.href,
          },
        ]}
      />

      <Container className="py-6 md:py-8">

        {/* Visible Breadcrumb */}

        <BrandBreadcrumb
          name={brand.name}
        />

        {/* Brand Header */}

        <BrandHeader
          key={brand.id}

          brand={brand}
        />

        {/* Responsive Product Layout */}

        <ShopLayout

          sidebar={
            <Suspense
              fallback={
                <ShopSidebarLoading />
              }
            >

              <BrandSidebar
                brand={brand}

                query={query}
              />

            </Suspense>
          }

          mobileFilters={
            <div className="mobile-shop-filter-controls">

              <ShopFilterDrawer
                key={listingKey}

                activeCount={activeCount}
              >

                <Suspense
                  fallback={
                    <ShopSidebarLoading />
                  }
                >

                  <BrandSidebar
                    brand={brand}

                    query={query}
                  />

                </Suspense>

              </ShopFilterDrawer>

            </div>
          }

        >

          {/* Brand Product Listing */}

          <Suspense
            key={listingKey}

            fallback={
              <ShopProductsLoading />
            }
          >

            <ShopProductListing
              query={query}

              basePath={brand.href}

              brandId={brand.id}
            />

          </Suspense>

        </ShopLayout>

      </Container>

    </div>
  );
}

// ==========================================
// Main Brand Archive Route
// ==========================================

export default function BrandPage({
  params,

  searchParams,
}: BrandPageProps) {
  return (
    <Suspense
      fallback={
        <BrandPageLoading />
      }
    >

      <BrandPageContent
        params={params}

        searchParams={searchParams}
      />

    </Suspense>
  );
}
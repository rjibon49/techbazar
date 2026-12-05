import type { Metadata } from "next";

import { Suspense } from "react";

import Container from
  "@/components/layout/Container";

import ShopBreadcrumb from
  "@/components/shop/ShopBreadcrumb";

import ShopHeader from
  "@/components/shop/ShopHeader";

import ShopLayout from
  "@/components/shop/ShopLayout";

import ShopSidebar from
  "@/components/shop/ShopSidebar";

import ShopProductListing from
  "@/components/shop/ShopProductListing";

import MobileShopFilters from
  "@/components/shop/MobileShopFilters";

import BreadcrumbJsonLd from
  "@/components/seo/BreadcrumbJsonLd";

import {
  ShopSidebarLoading,
  ShopProductsLoading,
} from "@/components/shop/ShopLoading";

import {
  parseShopQuery,
  buildShopUrl,
} from "@/lib/shop/query";

import {
  getShopRequestProducts,
  getValidatedShopQuery,
} from "@/lib/shop/request-data";

import {
  buildArchiveMetadata,
  buildUnavailableArchiveMetadata,
} from "@/lib/seo/archive-metadata";

import type {
  ShopSearchParams,
} from "@/lib/shop/types";

// ==========================================
// Configuration
// ==========================================

const SHOP_TITLE = "Shop";

const SHOP_DESCRIPTION =
  "Explore electronics, industrial equipment, development boards, robotics, sensors, tools and accessories at TechBazar.";

// ==========================================
// Page Props
// ==========================================

interface ShopPageProps {
  searchParams:
    Promise<ShopSearchParams>;
}

// ==========================================
// Dynamic SEO Metadata
// ==========================================

export async function generateMetadata({
  searchParams,
}: ShopPageProps): Promise<Metadata> {
  try {
    const params =
      await searchParams;

    const query =
      await getValidatedShopQuery(
        parseShopQuery(params),
      );

    const result =
      await getShopRequestProducts(
        query,
      );

    return buildArchiveMetadata({
      title: SHOP_TITLE,
      description:
        SHOP_DESCRIPTION,
      basePath: "/shop",
      query,
      resultStatus:
        result.status,
    });
  } catch {
    return buildUnavailableArchiveMetadata(
      SHOP_TITLE,
    );
  }
}

// ==========================================
// Loading State
// ==========================================

function ShopContentLoading() {
  return (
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
  );
}

// ==========================================
// Dynamic Shop Content
// ==========================================

async function ShopContent({
  searchParams,
}: ShopPageProps) {
  const params =
    await searchParams;

  const query =
    await getValidatedShopQuery(
      parseShopQuery(params),
    );

  const listingKey =
    buildShopUrl(query);

  return (
    <ShopLayout
      sidebar={
        <Suspense
          fallback={
            <ShopSidebarLoading />
          }
        >
          <ShopSidebar
            query={query}
            basePath="/shop"
          />
        </Suspense>
      }

      mobileFilters={
        <MobileShopFilters
          key={listingKey}
          query={query}
          basePath="/shop"
        />
      }

    >

      <Suspense
        key={listingKey}
        fallback={
          <ShopProductsLoading />
        }
      >
        <ShopProductListing
          query={query}
          basePath="/shop"
        />

      </Suspense>
    </ShopLayout>
  );
}

// ==========================================
// Main Shop Page
// ==========================================

export default function ShopPage({
  searchParams,
}: ShopPageProps) {
  return (
    <div className="shop-page">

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
        ]}
      />

      <Container className="py-6 md:py-8">
        <ShopBreadcrumb />
        <ShopHeader />
        <Suspense
          fallback={
            <ShopContentLoading />
          }
        >

          <ShopContent
            searchParams={searchParams}
          />
        </Suspense>
      </Container>
    </div>
  );
}
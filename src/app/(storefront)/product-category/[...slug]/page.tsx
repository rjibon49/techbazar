import type {
  Metadata,
} from "next";

import {
  Suspense,
} from "react";

import {
  notFound,
} from "next/navigation";

import Container from
  "@/components/layout/Container";

import CategoryBreadcrumb from
  "@/components/category/CategoryBreadcrumb";

import CategoryChildren from
  "@/components/category/CategoryChildren";

import ShopHeader from
  "@/components/shop/ShopHeader";

import ShopLayout from
  "@/components/shop/ShopLayout";

import ShopSidebar from
  "@/components/shop/ShopSidebar";

import ShopProductListing from
  "@/components/shop/ShopProductListing";

import ShopEmptyState from
  "@/components/shop/ShopEmptyState";

import {
  ShopSidebarLoading,
  ShopProductsLoading,
} from "@/components/shop/ShopLoading";

import {
  getCategoryArchive,
} from "@/lib/category/service";

import {
  parseShopQuery,
  buildShopUrl,
} from "@/lib/shop/query";

import type {
  ShopSearchParams,
} from "@/lib/shop/types";

import MobileShopFilters from
  "@/components/shop/MobileShopFilters";

import BreadcrumbJsonLd from
  "@/components/seo/BreadcrumbJsonLd";

import {
  buildArchiveMetadata,
  buildUnavailableArchiveMetadata,
} from "@/lib/seo/archive-metadata";

import {
  getShopRequestProducts,
  getValidatedShopQuery,
} from "@/lib/shop/request-data";

// ==========================================
// Dynamic Route Props
// ==========================================

interface CategoryPageProps {
  params: Promise<{
    slug: string[];
  }>;

  searchParams: Promise<ShopSearchParams>;
}

// ==========================================
// Dynamic SEO Metadata
// ==========================================

export async function generateMetadata({
  params,

  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  try {
    const [
      routeParams,
      urlParams,
    ] = await Promise.all([
      params,
      searchParams,
    ]);

    const archive =
      await getCategoryArchive(
        routeParams.slug.join("/"),
      );

    if (archive.status !== "ready") {
      return buildUnavailableArchiveMetadata(
        "Product Category",
      );
    }

    const category =
      archive.category;

    const query =
      await getValidatedShopQuery(
        parseShopQuery(urlParams),
      );

    const result =
      await getShopRequestProducts(
        query,

        {
          categoryId: category.id,
        },
      );

    return buildArchiveMetadata({
      title:
        `${category.name} Products`,

      description:
        category.description ||
        `Explore ${category.name} products at TechBazar. Browse our available product collection.`,

      basePath:
        category.href,

      query,

      resultStatus:
        result.status,
    });
  } catch {
    return buildUnavailableArchiveMetadata(
      "Product Category",
    );
  }
}

// ==========================================
// Dynamic Category Content
// ==========================================

async function CategoryPageContent({
  params,

  searchParams,
}: CategoryPageProps) {
  const [
    routeParams,

    urlParams,
  ] = await Promise.all([
    params,

    searchParams,
  ]);

  const result =
    await getCategoryArchive(
      routeParams.slug.join("/"),
    );

  // ========================================
  // Category Not Found
  // ========================================

  if (result.status === "not_found") {
    notFound();
  }

  // ========================================
  // Category API Unavailable
  // ========================================

  if (
    result.status === "unavailable"
  ) {
    return (
      <Container className="py-8">

        <ShopHeader
          title="Product Category"
          description=""
        />

        <ShopEmptyState
          unavailable
          retryHref={
            `/product-category/${routeParams.slug
              .map(encodeURIComponent)
              .join("/")}`
          }
        />

      </Container>
    );
  }

// ========================================
// Category Configuration
// ========================================

if (result.status !== "ready") {
  return null;
}

const {
  category,
  ancestors,
  children,
} = result;

  const query =
  await getValidatedShopQuery(
    parseShopQuery(urlParams),
  );

  const description =
    category.description ||
    `Explore our collection of ${category.name} products.`;

  // ========================================
  // Category Archive Rendering
  // ========================================

  return (
    <div className="shop-page category-page">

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

            ...ancestors.map(
                (ancestor) => ({
                name: ancestor.name,
                href: ancestor.href,
                }),
            ),

            {
                name: category.name,
                href: category.href,
            },
            ]}
        />

        <Container className="py-6 md:py-8">

        <CategoryBreadcrumb
          category={category}
          ancestors={ancestors}
        />

        <ShopHeader
          title={category.name}
          description={description}
        />

        <CategoryChildren
          categories={children}
        />

        <ShopLayout
            sidebar={
                <Suspense
                fallback={
                    <ShopSidebarLoading />
                }
                >

                <ShopSidebar
                    activeCategoryId={
                    category.id
                    }
                    query={query}
                    basePath={category.href}
                />

                </Suspense>
            }

            mobileFilters={
                <MobileShopFilters
                key={buildShopUrl(
                    query,
                    category.href,
                )}
                query={query}
                basePath={category.href}
                activeCategoryId={
                    category.id
                }
                />
            }
        >

          <Suspense
            key={buildShopUrl(
                query,
                category.href,
            )}
            fallback={
              <ShopProductsLoading />
            }
          >

            <ShopProductListing
              query={query}
              basePath={category.href}
              categoryId={category.id}
            />

          </Suspense>

        </ShopLayout>

      </Container>

    </div>
  );
}

// ==========================================
// Main Category Page
// ==========================================

export default function CategoryPage({
  params,

  searchParams,
}: CategoryPageProps) {
  return (
    <Suspense
      fallback={
        <Container className="py-8">

          <ShopProductsLoading />

        </Container>
      }
    >

      <CategoryPageContent
        params={params}
        searchParams={searchParams}
      />

    </Suspense>
  );
}
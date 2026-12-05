import type { Metadata } from "next";

import { Suspense } from "react";

import {
  notFound,
} from "next/navigation";

import Container from
  "@/components/layout/Container";

import BreadcrumbJsonLd from
  "@/components/seo/BreadcrumbJsonLd";

import ProductJsonLd from
  "@/components/seo/ProductJsonLd";

import ProductDetailsBreadcrumb from
  "@/components/product-details/ProductDetailsBreadcrumb";

import ProductDetailsLayout from
  "@/components/product-details/ProductDetailsLayout";

import ProductDetailsLoading from
  "@/components/product-details/ProductDetailsLoading";

import ProductDetailsUnavailable from
  "@/components/product-details/ProductDetailsUnavailable";

import {
  getProductDetails,
} from "@/lib/product-details/service";

import {
  buildProductPath,
} from "@/lib/product-details/paths";

import {
  buildProductMetadata,
  buildUnavailableProductMetadata,
} from "@/lib/seo/product-metadata";

// ==========================================
// Product Route Props
// ==========================================

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// ==========================================
// Dynamic Product Metadata
// ==========================================

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } =
    await params;

  const result =
    await getProductDetails(slug);

  // ========================================
// Invalid Product Metadata
  // ========================================

  if (result.status === "not_found") {
    return buildUnavailableProductMetadata(
      "Product Not Found",
    );
  }

  // ========================================
// Temporary API Failure Metadata
  // ========================================

  if (result.status === "unavailable") {
    return buildUnavailableProductMetadata(
      "Product Temporarily Unavailable",
    );
  }

  // ========================================
// Valid Product Metadata
  // ========================================

  return buildProductMetadata(
    result.details,
  );
}

// ==========================================
// Dynamic Product Content
// ==========================================

async function ProductPageContent({
  params,
}: ProductPageProps) {
  const { slug } =
    await params;

  const result =
    await getProductDetails(slug);

  // ========================================
// Product Not Found
  // ========================================

  if (result.status === "not_found") {
    notFound();
  }

  // ========================================
// Product Temporarily Unavailable
  // ========================================

  if (result.status === "unavailable") {
    return (
      <ProductDetailsUnavailable
        retryHref={
          buildProductPath(slug) ??
          "/shop"
        }
      />
    );
  }

  // ========================================
// Defensive Type Narrowing
  // ========================================

  if (result.status !== "ready") {
    return null;
  }

  const {
    details,
  } = result;

  // ========================================
// Product Details Rendering
  // ========================================

  return (
    <div className="product-details-page">

      {/* Product Structured Data */}

      <ProductJsonLd
        details={details}
      />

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
            name: details.name,
            href: details.href,
          },
        ]}
      />

      <Container className="py-6 md:py-8">

        {/* Visible Breadcrumb */}

        <ProductDetailsBreadcrumb
          productName={
            details.name
          }
        />

        {/* Product Content */}

        <ProductDetailsLayout
          details={details}
        />

      </Container>

    </div>
  );
}

// ==========================================
// Main Product Route
// ==========================================

export default function ProductPage({
  params,
}: ProductPageProps) {
  return (
    <Suspense
      fallback={
        <ProductDetailsLoading />
      }
    >

      <ProductPageContent
        params={params}
      />

    </Suspense>
  );
}
import { Suspense } from "react";

import ProductRecommendations from
  "./ProductRecommendations";

import ProductGallery from
  "./ProductGallery";

import ProductDetailsSummary from
  "./ProductDetailsSummary";

import VariableProductDetails from
  "./VariableProductDetails";

import ProductInformation from
  "./ProductInformation";

import {
  getVariableProductData,
} from "@/lib/product-details/variation-service";

import {
  getProductPricing,
} from "@/lib/product-details/pricing";

import {
  getProductInventory,
} from "@/lib/product-details/inventory";

import {
  getProductQuantityLimits,
} from "@/lib/product-details/quantity";

import type {
  ProductDetails,
} from "@/lib/product-details/types";

import {
  createWishlistProduct,
} from "@/lib/wishlist/product";

// ==========================================
// Component Props
// ==========================================

interface ProductDetailsLayoutProps {
  details: ProductDetails;
}

// ==========================================
// Standard Product Layout
// ==========================================

function StandardProductLayout({
  details,

  variationUnavailable = false,
}: {
  details: ProductDetails;

  variationUnavailable?: boolean;
}) {
  return (
    <div className="product-details-grid">

      {/* Product Gallery */}

      <div className="min-w-0">

        <ProductGallery
          key={details.id}

          images={details.images}

          productName={details.name}
        />

      </div>

      {/* Product Summary */}

      <div className="min-w-0">

        {variationUnavailable && (

          <div
            role="status"

            className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
          >

            Product options are currently
            unavailable. Please try again
            later.

          </div>

        )}

        <ProductDetailsSummary
          details={details}
        />

      </div>

    </div>
  );
}

// ==========================================
// Main Product Details Layout
// ==========================================

export default async function ProductDetailsLayout({
  details,
}: ProductDetailsLayoutProps) {
  const product =
    details.product;

  const isVariable =
    product.type === "variable";

  // ========================================
  // Retrieve Variable Product Data
  // ========================================

  const variationResult =
    isVariable
      ? await getVariableProductData(
          product,
        )
      : null;

  // ========================================
  // Normalize Review Count
  // ========================================

  const reviewCount =
    typeof product.review_count === "number" &&
    Number.isSafeInteger(
      product.review_count,
    ) &&
    product.review_count > 0
      ? product.review_count
      : 0;

  return (
    <article className="product-details-content">

      {/* ==================================
          Product Main Information
      ================================== */}

      {variationResult?.status === "ready" ? (

        <VariableProductDetails
          key={details.id}

          productId={
            details.id
          }

          productName={
            details.name
          }

          parentSku={
            details.sku
          }

          shortDescription={
            details.shortDescription
          }

          parentImages={
            details.images
          }

          parentPricing={
            getProductPricing(
              product,
            )
          }

          parentInventory={
            getProductInventory(
              product,
            )
          }

          parentQuantityLimits={
            getProductQuantityLimits(
              product,
            )
          }

          averageRating={
            product.average_rating
          }

          reviewCount={
            reviewCount
          }

          data={
            variationResult.data
          }

          wishlistProduct={
            createWishlistProduct(details.product)
          }
        />

      ) : (

        <StandardProductLayout
          details={details}

          variationUnavailable={
            isVariable
          }
        />

      )}

      {/* ==================================
          Phase 9.5
          Product Information Tabs
      ================================== */}

      <ProductInformation
        details={details}
      />

      <Suspense fallback={null}>
        <ProductRecommendations product={product} />
      </Suspense>

    </article>
  );
}
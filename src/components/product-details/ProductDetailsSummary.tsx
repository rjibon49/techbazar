import ProductRating from
  "@/components/product/ProductRating";

import ProductDetailsPrice from
  "./ProductDetailsPrice";

import ProductDetailsStock from
  "./ProductDetailsStock";

import ProductDetailsSku from
  "./ProductDetailsSku";

import ProductPurchasePanel from
  "./ProductPurchasePanel";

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

interface ProductDetailsSummaryProps {
  details: ProductDetails;
}

// ==========================================
// Product Type Labels
// ==========================================

function getProductTypeLabel(
  type: string,
): string {
  switch (type) {
    case "simple":
      return "Simple Product";

    case "variable":
      return "Variable Product";

    case "grouped":
      return "Grouped Product";

    case "external":
      return "External Product";

    default:
      return type || "Product";
  }
}

// ==========================================
// Normalize Product Review Count
// ==========================================

function normalizeReviewCount(
  value?: number,
): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0
  ) {
    return 0;
  }

  return value;
}

// ==========================================
// Product Details Summary
// ==========================================

export default function ProductDetailsSummary({
  details,
}: ProductDetailsSummaryProps) {
  const product =
    details.product;

  const wishlistProduct =
  createWishlistProduct(product);

  // ========================================
  // Derived Product Pricing
  // ========================================

  const pricing =
    getProductPricing(product);

  // ========================================
  // Derived Product Inventory
  // ========================================

  const inventory =
    getProductInventory(product);

  // ========================================
  // Product Quantity Limits
  // ========================================

  const quantityLimits =
    getProductQuantityLimits(product);

  // ========================================
  // Product Type and Options
  // ========================================

  const productType =
    details.type ||
    product.type ||
    "unknown";

  const requiresOptions =
    productType !== "simple" ||
    product.has_options === true;

  // ========================================
  // Purchasable Product Identifier
  // ========================================

  const purchaseProductId =
    productType === "simple" &&
    !requiresOptions &&
    product.is_password_protected !== true &&
    Number.isSafeInteger(details.id) &&
    details.id > 0
      ? details.id
      : null;

  // ========================================
  // Safe Product Rating Information
  // ========================================

  const reviewCount =
    normalizeReviewCount(
      product.review_count,
    );

  const averageRating =
    Number(
      product.average_rating ?? "",
    );

  const hasReviews =
    reviewCount > 0 &&
    typeof product.average_rating === "string" &&
    product.average_rating.trim() !== "" &&
    Number.isFinite(averageRating) &&
    averageRating >= 0 &&
    averageRating <= 5;

  // ========================================
  // Normalize SKU
  // ========================================

  const sku =
    details.sku?.trim() || "";

  // ========================================
  // Stable Purchase Panel Key
  // ========================================

  const purchasePanelKey = [
    details.id,

    productType,

    quantityLimits.minimum,

    quantityLimits.maximum,

    quantityLimits.step,

    quantityLimits.enabled,

    quantityLimits.soldIndividually,
  ].join(":");

  // ========================================
  // Summary Rendering
  // ========================================

  return (
    <section
      aria-labelledby="product-details-title"
      className="product-details-summary"
    >

      {/* Sale Badge */}

      {pricing.isOnSale && (
        <div>
          <span className="product-details-sale-badge">

            {pricing.discountPercentage !== null
              ? `${pricing.discountPercentage}% OFF`
              : "On Sale"}

          </span>
        </div>
      )}

      {/* Product Title */}

      <h1
        id="product-details-title"
        className="product-details-title"
      >

        {details.name}

      </h1>

      {/* Product Rating Summary */}

      {hasReviews && (
        product.is_password_protected === true ? (

          <ProductRating
            rating={product.average_rating}
            reviewCount={reviewCount}
          />

        ) : (

          <a
            href="#product-reviews"
            className="inline-flex w-fit items-center rounded-sm hover:opacity-80"
            aria-label={`Read ${reviewCount} customer reviews`}
          >

            <ProductRating
              rating={product.average_rating}
              reviewCount={reviewCount}
            />

          </a>

        )
      )}

      {/* Advanced Product Pricing */}

      <ProductDetailsPrice
        pricing={pricing}
      />

      {/* Product Inventory */}

      <ProductDetailsStock
        inventory={inventory}
      />

      {/* Product Short Description */}

      {details.shortDescription && (

        <p className="break-words text-sm leading-7 text-muted md:text-base">

          {details.shortDescription}

        </p>

      )}

      {/* Product Metadata */}

      <dl className="space-y-3 border-y border-border py-4 text-sm">

        {/* Product SKU */}

        {sku && (

          <ProductDetailsSku
            key={`${details.id}:${sku}`}
            sku={sku}
          />

        )}

        {/* Product Type */}

        <div className="flex flex-wrap items-center gap-2">

          <dt className="font-semibold">
            Product Type:
          </dt>

          <dd className="text-muted">

            {getProductTypeLabel(
              productType,
            )}

          </dd>

        </div>

      </dl>

      {/* Product Purchase Panel */}

      <ProductPurchasePanel
        key={purchasePanelKey}
        productId={purchaseProductId}
        wishlistProduct={wishlistProduct}
        pricing={pricing}
        inventory={inventory}
        limits={quantityLimits}
        productType={productType}
        requiresOptions={requiresOptions}
      />

    </section>
  );
}
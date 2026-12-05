import "server-only";

import ProductDescription from
  "./ProductDescription";

import ProductSpecifications from
  "./ProductSpecifications";

import ProductAdditionalInfo from
  "./ProductAdditionalInfo";

import ProductInformationTabs from
  "./ProductInformationTabs";

import ProductReviews from
  "./ProductReviews";

import {
  getProductInformation,
} from "@/lib/product-details/information";

import {
  getProductReviews,

  getProductReviewSummary,
} from "@/lib/product-details/review-service";

import type {
  ProductInformationTab,
} from "./ProductInformationTabs";

import type {
  ProductDetails,
} from "@/lib/product-details/types";

// ==========================================
// Component Props
// ==========================================

interface ProductInformationProps {
  details: ProductDetails;
}

// ==========================================
// Product Information
// ==========================================

export default async function ProductInformation({
  details,
}: ProductInformationProps) {
  const information =
    getProductInformation(
      details,
    );

  // ========================================
  // Base Product Information Tabs
  // ========================================

  const tabs:
    ProductInformationTab[] = [
      {
        id: "description",

        label: "Description",

        content: (
          <ProductDescription
            html={
              information.descriptionHtml
            }

            fallbackHtml={
              information.shortDescriptionHtml
            }

            isPasswordProtected={
              information.isPasswordProtected
            }
          />
        ),
      },
    ];

  // ========================================
  // Technical Specifications
  // ========================================

  if (
    information.specifications.length > 0
  ) {
    tabs.push({
      id: "specifications",

      label: "Specifications",

      content: (
        <ProductSpecifications
          specifications={
            information.specifications
          }
        />
      ),
    });
  }

  // ========================================
  // Additional Information
  // ========================================

  if (
    information.additionalInformation.length > 0 ||
    information.categories.length > 0
  ) {
    tabs.push({
      id: "additional-information",

      label: "Additional Information",

      content: (
        <ProductAdditionalInfo
          information={
            information.additionalInformation
          }

          categories={
            information.categories
          }
        />
      ),
    });
  }

  // ========================================
  // Phase 9.6 — Customer Reviews
  // ========================================

  if (
    !information.isPasswordProtected
  ) {
    const [
      reviewResult,

      summary,
    ] = await Promise.all([
      getProductReviews({
        productId:
          details.id,

        page: 1,

        sort: "latest",
      }),

      getProductReviewSummary(
        details.product,
      ),
    ]);

    if (
      reviewResult.status === "ready" &&
      reviewResult.data.total !== null
    ) {
      summary.reviewCount =
        reviewResult.data.total;
    }

    const reviewLabel =
      summary.reviewCount !== null
        ? `Reviews (${summary.reviewCount})`
        : "Reviews";

    tabs.push({
      id: "reviews",

      label: reviewLabel,

      content: (
        <ProductReviews
          key={details.id}

          productId={
            details.id
          }

          summary={
            summary
          }

          initialPage={
            reviewResult.status === "ready"
              ? reviewResult.data
              : null
          }
        />
      ),
    });
  }

  // ========================================
  // Render Product Information
  // ========================================

  return (
    <section
      id="product-information"

      aria-label="Product information"

      className="product-information-section"
    >

      <ProductInformationTabs
        key={details.id}

        tabs={tabs}
      />

    </section>
  );
}
import "server-only";

import Container from "@/components/layout/Container";

import Section from "@/components/layout/Section";

import ProductGrid from "@/components/product/ProductGrid";

import ProductCard from "@/components/product/ProductCard";

import ProductCarousel from "@/components/product/ProductCarousel";

import ErrorState from "@/components/shared/ErrorState";

import {
  getHomepageProductSectionData,
} from "@/lib/homepage/products";

import {
  getCategoryProductMetadata,
} from "@/lib/homepage/category-products";

import {
  normalizeHomepageColumns,
  PRODUCT_SECTION_HEADINGS,
} from "@/lib/homepage/config";

import {
  isProductSection,
  type HomepageSection,
} from "@/lib/homepage/types";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import type {
  SelectedProductDiagnostics,
} from "@/lib/homepage/selected-products";

interface HomepageProductSectionProps {
  section: HomepageSection;
  preview?: boolean;
}

// ==========================================
// Selected Product Diagnostics
// ==========================================

function SelectionDiagnostics({
  selection,
}: {
  selection: SelectedProductDiagnostics | null;
}) {
  if (!selection) {
    return null;
  }

  return (
    <div className="mb-5 rounded-lg border border-border bg-surface p-4">

      <h3 className="text-sm font-semibold">
        Selected Product Diagnostics
      </h3>

      <div className="mt-3 grid grid-cols-3 gap-3 text-sm">

        <div>
          <p className="text-xs text-muted">
            Requested
          </p>

          <p className="mt-1 font-bold">
            {selection.requestedCount}
          </p>
        </div>

        <div>
          <p className="text-xs text-muted">
            Returned
          </p>

          <p className="mt-1 font-bold text-success">
            {selection.returnedCount}
          </p>
        </div>

        <div>
          <p className="text-xs text-muted">
            Missing
          </p>

          <p className="mt-1 font-bold text-warning">
            {selection.missingIds.length}
          </p>
        </div>

      </div>

      {selection.missingIds.length > 0 && (
        <div className="mt-3 rounded-md bg-amber-50 p-3 text-xs text-amber-800">

          <p className="font-semibold">
            Products not returned:
          </p>

          <p className="mt-1 break-all">
            {selection.missingIds.join(", ")}
          </p>

          <p className="mt-2">
            Check product existence, published
            status and catalog visibility.
          </p>

        </div>
      )}

    </div>
  );
}

// ==========================================
// Homepage Product Section
// ==========================================

export default async function HomepageProductSection({
  section,
  preview = false,
}: HomepageProductSectionProps) {
  if (!isProductSection(section.type)) {
    return null;
  }

  // ========================================
  // Initial Configuration
  // ========================================

  const configuredHeading =
    section.heading?.trim();

  const configuredViewAllUrl =
    section.view_all?.enabled
      ? normalizeNavigationLink(
          section.view_all.url,
        ) ?? undefined
      : undefined;

  const categoryId =
    section.category_id ?? 0;

  const needsCategoryMetadata =
    section.type === "category_products" &&
    Number.isSafeInteger(categoryId) &&
    categoryId > 0 &&
    (
      !configuredHeading ||
      (
        section.view_all?.enabled &&
        !configuredViewAllUrl
      )
    );

  // ========================================
  // Parallel Data Retrieval
  // ========================================

  const [result, category] = await Promise.all([
    getHomepageProductSectionData(
      section,
    ).catch(() => null),

    needsCategoryMetadata
      ? getCategoryProductMetadata(
          categoryId,
        ).catch(() => null)
      : Promise.resolve(null),
  ]);

  // ========================================
  // Section Configuration
  // ========================================

  const heading =
    configuredHeading ||
    category?.name ||
    PRODUCT_SECTION_HEADINGS[section.type];

  const subtitle =
    section.subtitle || undefined;

  const columns =
    normalizeHomepageColumns(
      section.columns,
    );

  const sectionId =
    `homepage-section-${section.id}`;

  const viewAllUrl =
    section.view_all?.enabled
      ? configuredViewAllUrl ||
        category?.href ||
        undefined
      : undefined;

  const viewAllText =
    section.view_all?.text ||
    "View All";

  // ========================================
  // Request Failure
  // ========================================

  if (result === null) {
    if (!preview) {
      return null;
    }

    return (
      <Section title={heading}>

        <ErrorState
          title="Unable to load products"
          description="Check the WooCommerce product query and API connection."
        />

      </Section>
    );
  }

  // ========================================
  // Invalid Configuration
  // ========================================

  if (
    result.status === "invalid_configuration"
  ) {
    if (!preview) {
      return null;
    }

    return (
      <Section title={heading}>

        <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50 p-5 text-sm text-amber-800">

          <p className="font-semibold">
            Invalid section configuration
          </p>

          <p className="mt-2">
            {section.type === "category_products"
              ? "Select a valid product category in WordPress Homepage Builder."
              : section.type === "selected_products"
                ? "Enter valid product IDs in WordPress Homepage Builder."
                : "Review the homepage section configuration."}
          </p>

        </div>

      </Section>
    );
  }

  const products =
    result.products;

  const diagnostics =
    preview && result.selection
      ? (
          <SelectionDiagnostics
            selection={result.selection}
          />
        )
      : null;

  // ========================================
  // Empty Products
  // ========================================

  if (!products.length) {
    if (!preview) {
      return null;
    }

    return (
      <Section title={heading}>

        {diagnostics}

        <div className="rounded-lg border border-dashed border-border bg-surface p-6 text-center text-sm text-muted">

          No products available for this section.

        </div>

      </Section>
    );
  }

  // ========================================
  // Carousel Layout
  // ========================================

  if (section.layout === "carousel") {
    return (
      <section
        data-homepage-content="true"
        id={sectionId}
        className="site-section homepage-product-section"
      >

        <Container>

          {diagnostics}

          <ProductCarousel
            title={heading}
            subtitle={subtitle}
            viewAllUrl={viewAllUrl}
            viewAllText={viewAllText}
            ariaLabel={heading}
            desktopColumns={columns.desktop}
            tabletColumns={columns.tablet}
            mobileColumns={columns.mobile}
          >

            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}

          </ProductCarousel>

        </Container>

      </section>
    );
  }

  // ========================================
  // Grid Layout
  // ========================================

  return (
    <div data-homepage-content="true">

      <Section
        id={sectionId}
        title={heading}
        subtitle={subtitle}
        viewAllUrl={viewAllUrl}
        viewAllText={viewAllText}
        className="homepage-product-section"
      >

        {diagnostics}

        <ProductGrid
          products={products}
          desktopColumns={columns.desktop}
          tabletColumns={columns.tablet}
          mobileColumns={columns.mobile}
        />

      </Section>

    </div>
  );
}
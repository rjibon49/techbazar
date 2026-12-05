import "server-only";

import Container from "@/components/layout/Container";

import Section from "@/components/layout/Section";

import BrandCard from "@/components/brand/BrandCard";

import BrandGrid from "@/components/brand/BrandGrid";

import ProductCarousel from "@/components/product/ProductCarousel";

import {
  getHomepageSectionBrands,
} from "@/lib/homepage/brands";

import {
  normalizeHomepageColumns,
} from "@/lib/homepage/config";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import type {
  HomepageSection,
} from "@/lib/homepage/types";

interface HomepageBrandSectionProps {
  section: HomepageSection;
  preview?: boolean;
}

// ==========================================
// Homepage Brand Section
// ==========================================

export default async function HomepageBrandSection({
  section,
  preview = false,
}: HomepageBrandSectionProps) {
  if (section.type !== "brands") {
    return null;
  }

  // ========================================
  // Section Configuration
  // ========================================

  const heading =
    section.heading?.trim() ||
    "Shop by Brand";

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
      ? normalizeNavigationLink(
          section.view_all.url,
        ) ?? undefined
      : undefined;

  const viewAllText =
    section.view_all?.text ||
    "View All";

  // ========================================
  // Retrieve Brands
  // ========================================

  const brands =
    await getHomepageSectionBrands(
      section,
    ).catch(() => null);

  // ========================================
  // Empty or Unavailable Brands
  // ========================================

  if (!brands?.length) {
    if (!preview) {
      return null;
    }

    return (
      <Section title={heading}>

        <div className="rounded-lg border border-dashed border-border bg-surface p-6 text-center">

          <p className="text-sm font-medium">

            {brands === null
              ? "Unable to load product brands."
              : "No product brands available."}

          </p>

          <p className="mt-2 text-xs text-muted">

            Check the WooCommerce Brands API
            and product brand assignments.

          </p>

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
        className="site-section homepage-brand-section"
      >

        <Container>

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

            {brands.map((brand) => (
              <BrandCard
                key={brand.id}
                brand={brand}
                showCount={false}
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
        className="homepage-brand-section"
      >

        <BrandGrid
          brands={brands}
          desktopColumns={columns.desktop}
          tabletColumns={columns.tablet}
          mobileColumns={columns.mobile}
          showCount={false}
        />

      </Section>

    </div>
  );
}
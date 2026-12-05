import "server-only";

import Container from "@/components/layout/Container";

import Section from "@/components/layout/Section";

import CategoryGrid from "@/components/category/CategoryGrid";

import CategoryCard from "@/components/category/CategoryCard";

import ProductCarousel from "@/components/product/ProductCarousel";

import {
  getHomepageSectionCategories,
} from "@/lib/homepage/categories";

import {
  normalizeHomepageColumns,
} from "@/lib/homepage/config";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import type {
  HomepageSection,
} from "@/lib/homepage/types";

interface HomepageCategorySectionProps {
  section: HomepageSection;
  preview?: boolean;
}

// ==========================================
// Homepage Category Section
// ==========================================

export default async function HomepageCategorySection({
  section,
  preview = false,
}: HomepageCategorySectionProps) {
  if (section.type !== "categories") {
    return null;
  }

  // ========================================
  // Section Configuration
  // ========================================

  const heading =
    section.heading?.trim() ||
    "Shop by Category";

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
  // Retrieve Categories
  // ========================================

  const categories =
    await getHomepageSectionCategories(
      section,
    ).catch(() => null);

  // ========================================
  // Empty or Unavailable Categories
  // ========================================

  if (!categories?.length) {
    if (!preview) {
      return null;
    }

    return (
      <Section title={heading}>

        <div className="rounded-lg border border-dashed border-border bg-surface p-6 text-center text-sm text-muted">

          {categories === null
            ? "Unable to load product categories."
            : "No categories available for this section."}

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
        className="site-section homepage-category-section"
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

            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                showCount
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
        className="homepage-category-section"
      >

        <CategoryGrid
          categories={categories}
          desktopColumns={columns.desktop}
          tabletColumns={columns.tablet}
          mobileColumns={columns.mobile}
          showCount
        />

      </Section>

    </div>
  );
}
import "server-only";

import {
  Suspense,
  type ReactNode,
} from "react";

import Container from
  "@/components/layout/Container";

import Section from
  "@/components/layout/Section";

import Badge from
  "@/components/ui/Badge";

import HomepageProductSection from
  "./sections/HomepageProductSection";

import HomepageHeroSection from
  "./sections/HomepageHeroSection";

import HomepageBannerSection from
  "./sections/HomepageBannerSection";

import HomepageCategorySection from
  "./sections/HomepageCategorySection";

import HomepageBrandSection from
  "./sections/HomepageBrandSection";

import HomepageSectionSkeleton from
  "./HomepageSectionSkeleton";

import CategorySkeleton from
  "@/components/category/CategorySkeleton";

import BrandSkeleton from
  "@/components/brand/BrandSkeleton";

import HomepageSectionBoundary from
  "./HomepageSectionBoundary";

import {
  isProductSection,
  type HomepageSection,
} from "@/lib/homepage/types";

interface HomepageSectionRendererProps {
  section: HomepageSection;

  preview?: boolean;

  priority?: boolean;
}

// ==========================================
// Loading Wrapper
// ==========================================

function LoadingSection({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div data-homepage-loading="true">
      {children}
    </div>
  );
}

// ==========================================
// Hero Skeleton
// ==========================================

function HeroSkeleton() {
  return (
    <Container className="py-4">

      <div
        role="status"
        aria-label="Loading hero banners"
        className="homepage-hero-slide rounded-lg bg-slate-200 motion-safe:animate-pulse"
      />

    </Container>
  );
}

// ==========================================
// Promotional Banner Skeleton
// ==========================================

function BannerSkeleton() {
  return (
    <Container className="py-4">

      <div
        role="status"
        aria-label="Loading promotional banners"
        className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3"
      >

        {Array.from(
          { length: 3 },
          (_, index) => (

            <div
              key={index}
              className="aspect-[2/1] rounded-lg bg-slate-200 motion-safe:animate-pulse"
            />

          ),
        )}

      </div>

    </Container>
  );
}

// ==========================================
// Homepage Renderer
// ==========================================

export default function HomepageSectionRenderer({
  section,

  preview = false,

  priority = false,
}: HomepageSectionRendererProps) {
  let content: ReactNode;

  let fallback: ReactNode;

  // Hero Slider

  if (section.type === "hero") {
    content = (
      <HomepageHeroSection
        section={section}
        preview={preview}
        priority={priority}
      />
    );

    fallback = <HeroSkeleton />;
  }

  // Promotional Banners

  else if (section.type === "banners") {
    content = (
      <HomepageBannerSection
        section={section}
        preview={preview}
      />
    );

    fallback = <BannerSkeleton />;
  }

  // Categories

  else if (section.type === "categories") {
    content = (
      <HomepageCategorySection
        section={section}
        preview={preview}
      />
    );

    fallback = (
      <CategorySkeleton
        section={section}
      />
    );
  }

  // Brands

  else if (section.type === "brands") {
    content = (
      <HomepageBrandSection
        section={section}
        preview={preview}
      />
    );

    fallback = (
      <BrandSkeleton
        section={section}
      />
    );
  }

  // Product Sections

  else if (
    isProductSection(section.type)
  ) {
    content = (
      <HomepageProductSection
        section={section}
        preview={preview}
      />
    );

    fallback = (
      <HomepageSectionSkeleton
        section={section}
      />
    );
  }

  // Unsupported Section

  else {
    if (!preview) {
      return null;
    }

    return (
      <Section
        title={
          section.heading ||
          section.type
        }
      >

        <div className="rounded-lg border border-dashed border-border bg-surface p-6">

          <Badge variant="warning">
            Unsupported Renderer
          </Badge>

          <p className="mt-3 text-sm text-muted">
            Section type: {section.type}
          </p>

        </div>

      </Section>
    );
  }

  return (
    <HomepageSectionBoundary
      key={section.id}
      sectionId={section.id}
      sectionType={section.type}
      preview={preview}
    >

      <Suspense
        fallback={
          <LoadingSection>
            {fallback}
          </LoadingSection>
        }
      >

        {content}

      </Suspense>

    </HomepageSectionBoundary>
  );
}
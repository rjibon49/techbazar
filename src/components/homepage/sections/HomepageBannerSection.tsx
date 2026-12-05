import "server-only";

import Section from "@/components/layout/Section";

import PromotionalBannerGrid from "@/components/homepage/banners/PromotionalBannerGrid";

import {
  getHomepageSectionBanners,
} from "@/lib/homepage/banners";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import type {
  HomepageSection,
} from "@/lib/homepage/types";

interface HomepageBannerSectionProps {
  section: HomepageSection;
  preview?: boolean;
}

// ==========================================
// Normalize Banner Columns
// ==========================================

function normalizeBannerColumns(
  value: number | null | undefined,
  fallback: number,
  maximum: number,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return fallback;
  }

  return Math.min(
    Math.max(Math.floor(value), 1),
    maximum,
  );
}

// ==========================================
// Homepage Promotional Banner Section
// ==========================================

export default async function HomepageBannerSection({
  section,
  preview = false,
}: HomepageBannerSectionProps) {
  if (section.type !== "banners") {
    return null;
  }

  // ========================================
  // Section Configuration
  // ========================================

  const heading =
    section.heading?.trim() ||
    undefined;

  const subtitle =
    section.subtitle?.trim() ||
    undefined;

  const sectionId =
    `homepage-section-${section.id}`;

  const desktopColumns =
    normalizeBannerColumns(
      section.columns?.desktop,
      3,
      4,
    );

  const tabletColumns =
    normalizeBannerColumns(
      section.columns?.tablet,
      2,
      3,
    );

  const mobileColumns =
    normalizeBannerColumns(
      section.columns?.mobile,
      1,
      2,
    );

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
  // Retrieve Promotional Banners
  // ========================================

  const banners =
    await getHomepageSectionBanners(
      section,
    ).catch(() => null);

  // ========================================
  // Empty or Unavailable Banners
  // ========================================

  if (!banners?.length) {
    if (!preview) {
      return null;
    }

    return (
      <Section
        title={
          heading ||
          "Promotional Banners"
        }
      >

        <div className="rounded-lg border border-dashed border-border bg-surface p-6 text-center">

          <p className="text-sm font-medium">

            {banners === null
              ? "Unable to load promotional banners."
              : "No promotional banners available."}

          </p>

          <p className="mt-2 text-xs text-muted">

            Check active banners and the configured
            banner position in WordPress.

          </p>

        </div>

      </Section>
    );
  }

  // ========================================
  // Promotional Banner Grid
  // ========================================

  return (
    <div data-homepage-content="true">

      <Section
        id={sectionId}
        title={heading}
        subtitle={subtitle}
        viewAllUrl={viewAllUrl}
        viewAllText={viewAllText}
        className="homepage-banner-section"
      >

        <PromotionalBannerGrid
          banners={banners}
          desktopColumns={desktopColumns}
          tabletColumns={tabletColumns}
          mobileColumns={mobileColumns}
        />

      </Section>

    </div>
  );
}
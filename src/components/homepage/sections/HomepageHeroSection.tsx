import "server-only";

import Container from "@/components/layout/Container";

import HeroSlider from "@/components/homepage/banners/HeroSlider";

import {
  getHomepageHeroBanners,
} from "@/lib/homepage/banners";

import type {
  HomepageSection,
} from "@/lib/homepage/types";

interface HomepageHeroSectionProps {
  section: HomepageSection;
  preview?: boolean;
  priority?: boolean;
}

// ==========================================
// Homepage Hero Section
// ==========================================

export default async function HomepageHeroSection({
  section,
  preview = false,
  priority = false,
}: HomepageHeroSectionProps) {
  if (section.type !== "hero") {
    return null;
  }

  const banners = await getHomepageHeroBanners(
    section.item_limit || 8,
  ).catch(() => null);

  // ========================================
  // Empty or Unavailable Banners
  // ========================================

  if (!banners?.length) {
    if (!preview) {
      return null;
    }

    return (
      <Container className="py-5">
        <div className="rounded-lg border border-dashed border-border bg-surface p-8 text-center">

          <h2 className="font-semibold">
            {section.heading || "Hero Banner"}
          </h2>

          <p className="mt-2 text-sm text-muted">
            {banners === null
              ? "Unable to retrieve hero banners."
              : "No active hero banners available."}
          </p>

        </div>
      </Container>
    );
  }

  // ========================================
  // Hero Slider
  // ========================================

  return (
    <section
      data-homepage-content="true"
      id={`homepage-section-${section.id}`}
      aria-label={
        section.heading || "Featured promotions"
      }
      className="homepage-hero-section"
    >
      <Container>

        <HeroSlider
          banners={banners}
          interval={6000}
          autoplay
          priority={priority}
        />

      </Container>
    </section>
  );
}
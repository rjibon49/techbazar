import type {
  CSSProperties,
} from "react";

import Container from
  "@/components/layout/Container";

import ProductSkeleton from
  "@/components/product/ProductSkeleton";

import {
  normalizeHomepageColumns,
  normalizeProductLimit,
} from "@/lib/homepage/config";

import type {
  HomepageSection,
} from "@/lib/homepage/types";

interface HomepageSectionSkeletonProps {
  section: HomepageSection;
}

export default function HomepageSectionSkeleton({
  section,
}: HomepageSectionSkeletonProps) {
  const columns =
    normalizeHomepageColumns(
      section.columns,
    );

  const limit =
    normalizeProductLimit(
      section.item_limit,
    );

  const styles = {
    "--product-cols-desktop":
      columns.desktop,

    "--product-cols-tablet":
      columns.tablet,

    "--product-cols-mobile":
      columns.mobile,
  } as CSSProperties;

  const isCarousel =
    section.layout === "carousel";

  const count = Math.min(
    limit,
    isCarousel
      ? columns.desktop
      : 12,
  );

  return (
    <section
      className="site-section"
      role="status"
      aria-label="Loading homepage section"
    >

      <Container>

        <div
          aria-hidden="true"
          className="mb-5 flex items-center justify-between motion-safe:animate-pulse"
        >

          <div className="h-6 w-44 rounded bg-slate-200" />

          <div className="h-3 w-16 rounded bg-slate-200" />

        </div>

        <div
          style={styles}
          className="product-grid"
        >

          {Array.from(
            { length: count },
            (_, index) => (

              <ProductSkeleton
                key={index}
              />

            ),
          )}

        </div>

      </Container>

    </section>
  );
}
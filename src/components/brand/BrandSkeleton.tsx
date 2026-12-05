import type {
  CSSProperties,
} from "react";

import Container from
  "@/components/layout/Container";

import {
  normalizeHomepageColumns,
  normalizeInteger,
} from "@/lib/homepage/config";

import type {
  HomepageSection,
} from "@/lib/homepage/types";

interface BrandSkeletonProps {
  section: HomepageSection;
}

export default function BrandSkeleton({
  section,
}: BrandSkeletonProps) {
  const columns =
    normalizeHomepageColumns(
      section.columns,
    );

  const count = Math.min(
    normalizeInteger(
      section.item_limit,
      12,
      1,
      48,
    ),

    section.layout === "carousel"
      ? columns.desktop
      : 16,
  );

  const styles = {
    "--product-cols-desktop":
      columns.desktop,

    "--product-cols-tablet":
      columns.tablet,

    "--product-cols-mobile":
      columns.mobile,
  } as CSSProperties;

  return (
    <section
      role="status"
      aria-label="Loading brands"
      className="site-section"
    >

      <Container>

        <div
          aria-hidden="true"
          className="mb-5 h-6 w-40 rounded bg-slate-200 motion-safe:animate-pulse"
        />

        <div
          style={styles}
          className="product-grid"
          aria-hidden="true"
        >

          {Array.from(
            { length: count },
            (_, index) => (

              <div
                key={index}
                className="rounded-lg border border-border bg-surface p-4 motion-safe:animate-pulse"
              >

                <div className="h-20 rounded bg-slate-100 md:h-24" />

                <div className="mx-auto mt-3 h-3 w-3/4 rounded bg-slate-200" />

              </div>

            ),
          )}

        </div>

      </Container>

    </section>
  );
}
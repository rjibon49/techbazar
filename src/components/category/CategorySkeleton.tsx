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

interface CategorySkeletonProps {
  section: HomepageSection;
}

export default function CategorySkeleton({
  section,
}: CategorySkeletonProps) {
  const columns =
    normalizeHomepageColumns(
      section.columns,
    );

  const limit = normalizeInteger(
    section.item_limit,
    12,
    1,
    48,
  );

  const count = Math.min(
    limit,

    section.layout === "carousel"
      ? columns.desktop
      : 12,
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
      aria-label="Loading categories"
      className="site-section"
    >

      <Container>

        <div
          aria-hidden="true"
          className="mb-5 h-6 w-44 max-w-full rounded bg-slate-200 motion-safe:animate-pulse"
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
                className="flex flex-col items-center rounded-xl border border-border bg-surface p-4 motion-safe:animate-pulse"
              >

                <div className="aspect-square w-full max-w-40 rounded-full bg-slate-200" />

                <div className="mt-4 h-4 w-3/4 rounded bg-slate-200" />

                <div className="mt-2 h-3 w-16 rounded bg-slate-100" />

              </div>

            ),
          )}

        </div>

      </Container>

    </section>
  );
}
import type { Metadata } from "next";

import { Suspense } from "react";

import Container from
  "@/components/layout/Container";

import HomepageRenderer from
  "@/components/homepage/HomepageRenderer";

import {
  ProductGridSkeleton,
} from "@/components/product/ProductSkeleton";

export const metadata: Metadata = {
  title: {
    absolute:
      "TechBazar | Electronics & Technology Products",
  },

  description:
    "Explore electronics, electronic components, development boards and technology products at TechBazar.",
};

function HomepageLoading() {
  return (
    <Container className="py-8">

      <div
        aria-hidden="true"
        className="mb-8 space-y-3 motion-safe:animate-pulse"
      >

        <div className="h-8 w-56 max-w-full rounded bg-slate-200" />

        <div className="h-4 w-80 max-w-full rounded bg-slate-100" />

      </div>

      <ProductGridSkeleton count={12} />

    </Container>
  );
}

export default function HomePage() {
  return (
    <main className="w-full">

      <Suspense
        fallback={<HomepageLoading />}
      >

        <HomepageRenderer />

      </Suspense>

    </main>
  );
}
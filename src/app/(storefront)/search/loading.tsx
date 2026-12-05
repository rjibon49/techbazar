import Container from
  "@/components/layout/Container";

import {
  ProductGridSkeleton,
} from "@/components/product/ProductSkeleton";

export default function SearchLoading() {
  return (
    <Container className="py-8">

      <div className="mb-8 rounded-lg border border-border bg-surface p-6 motion-safe:animate-pulse">

        <div className="mb-5 h-7 w-48 rounded bg-slate-200" />

        <div className="h-11 w-full rounded bg-slate-100" />

        <div className="mt-4 h-3 w-56 max-w-full rounded bg-slate-200" />

      </div>

      <ProductGridSkeleton count={12} />

    </Container>
  );
}
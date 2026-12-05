import Container from
  "@/components/layout/Container";

import ShopLayout from
  "@/components/shop/ShopLayout";

import {
  ShopSidebarLoading,
  ShopProductsLoading,
} from "@/components/shop/ShopLoading";

export default function Loading() {
  return (
    <div className="shop-page brand-page">
      <Container className="py-6 md:py-8">
        <div
          aria-hidden="true"
          className="mb-5 h-4 w-52 rounded bg-slate-200 motion-safe:animate-pulse"
        />

        <div
          aria-hidden="true"
          className="brand-archive-header motion-safe:animate-pulse"
        >

          <div className="brand-archive-logo bg-slate-100" />

          <div className="min-w-0 flex-1 space-y-3">
            <div className="h-8 w-52 max-w-full rounded bg-slate-200" />
            <div className="h-4 w-80 max-w-full rounded bg-slate-100" />
          </div>

        </div>

        <ShopLayout
          sidebar={
            <ShopSidebarLoading />
          }
          mobileFilters={
            <div
              aria-hidden="true"
              className="h-10 w-28 rounded-md bg-slate-200 motion-safe:animate-pulse"
            />
          }
        >

          <ShopProductsLoading />
        </ShopLayout>
      </Container>
    </div>
  );
}
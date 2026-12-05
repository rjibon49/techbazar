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
    <div
      role="status"
      aria-label="Loading product category"
      className="shop-page category-page"
    >

      <Container className="py-6 md:py-8">

        <div
          aria-hidden="true"
          className="mb-5 h-4 w-52 max-w-full rounded bg-slate-200 motion-safe:animate-pulse"
        />

        <div
          aria-hidden="true"
          className="mb-3 h-8 w-64 max-w-full rounded bg-slate-200 motion-safe:animate-pulse"
        />

        <div
          aria-hidden="true"
          className="mb-8 h-4 w-96 max-w-full rounded bg-slate-100 motion-safe:animate-pulse"
        />

        <ShopLayout
          sidebar={
            <ShopSidebarLoading />
          }
        >

          <ShopProductsLoading />

        </ShopLayout>

      </Container>

    </div>
  );
}
import Container from "@/components/layout/Container";

import ShopBreadcrumb from "@/components/shop/ShopBreadcrumb";

import ShopHeader from "@/components/shop/ShopHeader";

import ShopLayout from "@/components/shop/ShopLayout";

import {
  ShopSidebarLoading,
  ShopProductsLoading,
} from "@/components/shop/ShopLoading";

export default function Loading() {
  return (
    <div className="shop-page">

      <Container className="py-6 md:py-8">

        <ShopBreadcrumb />

        <ShopHeader />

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
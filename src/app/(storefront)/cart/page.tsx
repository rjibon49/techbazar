import type { Metadata } from "next";

import Container from
  "@/components/layout/Container";

import Breadcrumb from
  "@/components/shared/Breadcrumb";

import CartPage from
  "@/components/cart/CartPage";

// ==========================================
// Shopping Cart Metadata
// ==========================================

export const metadata: Metadata = {
  title: "Shopping Cart",

  description:
    "Review and manage your TechBazar shopping cart.",

  robots: {
    index: false,
    follow: false,

    googleBot: {
      index: false,
      follow: false,
    },
  },

  alternates: {
    canonical: null,
  },
};

// ==========================================
// Shopping Cart Route
// ==========================================

export default function ShoppingCartPage() {
  return (
    <Container className="pb-10 pt-2 md:pb-14">

      <Breadcrumb
        items={[
          {
            label: "Shopping Cart",
          },
        ]}
      />

      <CartPage />

    </Container>
  );
}
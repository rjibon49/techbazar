import type { Metadata } from "next";

import Container from "@/components/layout/Container";

import Breadcrumb from "@/components/shared/Breadcrumb";

import CheckoutPage from "@/components/checkout/CheckoutPage";

// ==========================================
// Checkout Metadata
// ==========================================

export const metadata: Metadata = {
  title: "Checkout",

  description:
    "Complete your TechBazar checkout.",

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
// Checkout Route
// ==========================================

export default function CheckoutRoute() {
  return (
    <Container className="pb-10 pt-2 md:pb-14">

      <Breadcrumb
        items={[
          { label: "Checkout" },
        ]}
      />

      <CheckoutPage />

    </Container>
  );
}
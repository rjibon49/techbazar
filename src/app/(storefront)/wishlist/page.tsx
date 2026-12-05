import type { Metadata } from "next";

import Container from
  "@/components/layout/Container";

import Breadcrumb from
  "@/components/shared/Breadcrumb";

import WishlistPage from
  "@/components/wishlist/WishlistPage";

// ==========================================
// Wishlist Metadata
// ==========================================

export const metadata: Metadata = {
  title: "My Wishlist",

  description:
    "Manage your favorite products on TechBazar.",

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
// Wishlist Route
// ==========================================

export default function WishlistRoute() {
  return (
    <Container className="pb-10 pt-2 md:pb-14">
      <Breadcrumb
        items={[
          {
            label: "My Wishlist",
          },
        ]}
      />

      <WishlistPage />
    </Container>
  );
}
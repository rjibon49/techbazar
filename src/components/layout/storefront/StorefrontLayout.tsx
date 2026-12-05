import "server-only";

import {
  Suspense,
  type ReactNode,
} from "react";

import Header from
  "@/components/layout/header/Header";

import Footer from
  "@/components/layout/footer/Footer";

import HeaderSkeleton from
  "./HeaderSkeleton";

import FooterSkeleton from
  "./FooterSkeleton";

interface StorefrontLayoutProps {
  children: ReactNode;
}

export default function StorefrontLayout({
  children,
}: StorefrontLayoutProps) {
  return (
    <div className="storefront-shell">

      {/* Accessibility Skip Link */}

      <a
        href="#storefront-content"
        className="storefront-skip-link"
      >

        Skip to content

      </a>

      {/* Global Sticky Header */}

      <div className="storefront-header">

        <Suspense
          fallback={<HeaderSkeleton />}
        >

          <Header />

        </Suspense>

      </div>

      {/* Page Content */}

      <div
        id="storefront-content"
        tabIndex={-1}
        className="storefront-content"
      >

        {children}

      </div>

      {/* Global Dynamic Footer */}

      <Suspense
        fallback={<FooterSkeleton />}
      >

        <Footer />

      </Suspense>

    </div>
  );
}
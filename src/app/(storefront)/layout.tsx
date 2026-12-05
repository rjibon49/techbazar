import type { ReactNode } from "react";

import StorefrontLayout from
  "@/components/layout/storefront/StorefrontLayout";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({
  children,
}: LayoutProps) {
  return (
    <StorefrontLayout>

      {children}

    </StorefrontLayout>
  );
}
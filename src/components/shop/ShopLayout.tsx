import type {
  CSSProperties,
  ReactNode,
} from "react";

import {
  SHOP_CONFIG,
} from "@/lib/shop/config";

interface ShopLayoutProps {
  sidebar?: ReactNode;

  mobileFilters?: ReactNode;

  children: ReactNode;
}

// ==========================================
// Responsive Shop Layout
// ==========================================

export default function ShopLayout({
  sidebar,

  mobileFilters,

  children,
}: ShopLayoutProps) {
  const styles = {
    "--shop-sidebar-width":
      `${SHOP_CONFIG.sidebarWidth}px`,
  } as CSSProperties;

  return (
    <div
      style={styles}
      className="shop-layout"
    >

      {/* Desktop Sidebar */}

      {sidebar && (
        <aside
          aria-label="Shop categories and filters"
          className="shop-sidebar"
        >

          {sidebar}

        </aside>
      )}

      {/* Main Product Listing */}

      <div className="shop-main">

        {mobileFilters && (

          <div className="shop-mobile-controls">

            {mobileFilters}

          </div>

        )}

        {children}

      </div>

    </div>
  );
}
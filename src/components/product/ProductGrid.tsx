import type {
  CSSProperties,
} from "react";

import { cn } from "@/lib/utils";

import ProductCard from "./ProductCard";

import EmptyState from
  "@/components/shared/EmptyState";

import type {
  WooProduct,
} from "@/types/woocommerce";

interface ProductGridProps {
  products: WooProduct[];

  className?: string;

  desktopColumns?: number;

  tabletColumns?: number;

  mobileColumns?: number;

  eagerCount?: number;

  showRating?: boolean;

  showCategory?: boolean;
}

function normalizeColumns(
  value: number,
  fallback: number,
  max: number,
): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(
    Math.max(Math.floor(value), 1),
    max,
  );
}

export default function ProductGrid({
  products,

  className,

  desktopColumns = 6,

  tabletColumns = 3,

  mobileColumns = 2,

  eagerCount = 0,

  showRating = true,

  showCategory = true,
}: ProductGridProps) {
  if (!products.length) {
    return (
      <EmptyState
        title="No products found"
        description="Products will appear here when available."
      />
    );
  }

  const styles = {
    "--product-cols-mobile":
      normalizeColumns(
        mobileColumns,
        2,
        4,
      ),

    "--product-cols-tablet":
      normalizeColumns(
        tabletColumns,
        3,
        6,
      ),

    "--product-cols-desktop":
      normalizeColumns(
        desktopColumns,
        6,
        8,
      ),
  } as CSSProperties;

  return (
    <div
      style={styles}
      className={cn(
        "product-grid",
        className,
      )}
    >
      {products.map(
        (product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            eagerImage={
              index < eagerCount
            }
            showRating={showRating}
            showCategory={showCategory}
          />
        ),
      )}
    </div>
  );
}
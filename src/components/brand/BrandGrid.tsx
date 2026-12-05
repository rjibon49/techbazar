import type {
  CSSProperties,
} from "react";

import { cn } from "@/lib/utils";

import BrandCard from "./BrandCard";

import {
  normalizeHomepageColumns,
} from "@/lib/homepage/config";

import type {
  HomepageBrand,
} from "@/lib/homepage/brands";

interface BrandGridProps {
  brands: HomepageBrand[];

  desktopColumns?: number;

  tabletColumns?: number;

  mobileColumns?: number;

  showCount?: boolean;

  className?: string;
}

export default function BrandGrid({
  brands,

  desktopColumns = 6,

  tabletColumns = 3,

  mobileColumns = 2,

  showCount = false,

  className,
}: BrandGridProps) {
  if (!brands.length) {
    return null;
  }

  const columns =
    normalizeHomepageColumns({
      desktop: desktopColumns,

      tablet: tabletColumns,

      mobile: mobileColumns,
    });

  const styles = {
    "--product-cols-desktop":
      columns.desktop,

    "--product-cols-tablet":
      columns.tablet,

    "--product-cols-mobile":
      columns.mobile,
  } as CSSProperties;

  return (
    <div
      style={styles}
      className={cn(
        "product-grid brand-grid",

        className,
      )}
    >

      {brands.map((brand) => (

        <BrandCard
          key={brand.id}
          brand={brand}
          showCount={showCount}
        />

      ))}

    </div>
  );
}
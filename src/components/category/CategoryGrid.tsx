import type {
  CSSProperties,
} from "react";

import { cn } from "@/lib/utils";

import CategoryCard from
  "./CategoryCard";

import {
  normalizeHomepageColumns,
} from "@/lib/homepage/config";

import type {
  HomepageCategory,
} from "@/lib/homepage/categories";

interface CategoryGridProps {
  categories: HomepageCategory[];

  desktopColumns?: number;

  tabletColumns?: number;

  mobileColumns?: number;

  showCount?: boolean;

  className?: string;
}

export default function CategoryGrid({
  categories,

  desktopColumns = 6,

  tabletColumns = 3,

  mobileColumns = 2,

  showCount = true,

  className,
}: CategoryGridProps) {
  if (!categories.length) {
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
        "product-grid category-grid",
        className,
      )}
    >

      {categories.map((category) => (

        <CategoryCard
          key={category.id}
          category={category}
          showCount={showCount}
        />

      ))}

    </div>
  );
}
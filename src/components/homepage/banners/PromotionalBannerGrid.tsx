import type {
  CSSProperties,
} from "react";

import BannerSlide from "./BannerSlide";

import { cn } from "@/lib/utils";

import type {
  HomepageBanner,
} from "@/lib/homepage/banners";

interface PromotionalBannerGridProps {
  banners: HomepageBanner[];

  desktopColumns?: number;

  tabletColumns?: number;

  mobileColumns?: number;

  className?: string;
}

function normalizeColumns(
  value: number,
  max: number,
): number {
  return Number.isFinite(value)
    ? Math.min(
        Math.max(Math.floor(value), 1),
        max,
      )
    : 1;
}

export default function PromotionalBannerGrid({
  banners,

  desktopColumns = 3,

  tabletColumns = 2,

  mobileColumns = 1,

  className,
}: PromotionalBannerGridProps) {
  if (!banners.length) {
    return null;
  }

  const styles = {
    "--promo-cols-desktop":
      Math.min(
        banners.length,
        normalizeColumns(desktopColumns, 4),
      ),

    "--promo-cols-tablet":
      Math.min(
        banners.length,
        normalizeColumns(tabletColumns, 3),
      ),

    "--promo-cols-mobile":
      Math.min(
        banners.length,
        normalizeColumns(mobileColumns, 2),
      ),
  } as CSSProperties;

  return (
    <div
      style={styles}
      className={cn(
        "homepage-promo-grid",
        className,
      )}
    >

      {banners.map((banner) => (

        <BannerSlide
          key={banner.id}
          banner={banner}
          variant="promo"
        />

      ))}

    </div>
  );
}
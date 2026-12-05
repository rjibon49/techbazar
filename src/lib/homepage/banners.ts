import "server-only";
import { cache } from "react";

import {
  getBanners,
} from "@/lib/wordpress/banners";

import {
  getSafeProductImage,
} from "@/lib/product/images";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import type {
  HomepageSection,
} from "./types";

// ==========================================
// Banner Types
// ==========================================

export interface HomepageBannerImage {
  url: string;
  alt: string;
  width: number;
  height: number;
}

export interface HomepageBanner {
  id: number;

  position: string;

  heading: string;

  subtitle: string;

  buttonText: string;

  href: string | null;

  target: "_self" | "_blank";

  sortOrder: number;

  desktopImage: HomepageBannerImage;

  mobileImage: HomepageBannerImage | null;
}

type BannerResponse = Awaited<
  ReturnType<typeof getBanners>
>;

type WordPressBanner =
  BannerResponse["items"][number];

const PROMOTIONAL_POSITIONS = [
  "promo_left",
  "promo_center",
  "promo_right",
] as const;

const HOMEPAGE_BANNER_POSITIONS = [
  "homepage_mid",
  "homepage_bottom",
] as const;

// ==========================================
// Image Validation
// ==========================================

function normalizeImage(
  image: unknown,
): HomepageBannerImage | null {
  if (
    !image ||
    typeof image !== "object" ||
    !("url" in image) ||
    typeof image.url !== "string"
  ) {
    return null;
  }

  const url = getSafeProductImage(
    image.url,
  );

  if (!url) {
    return null;
  }

  const alt =
    "alt" in image &&
    typeof image.alt === "string"
      ? image.alt
      : "";

  const width =
    "width" in image &&
    typeof image.width === "number" &&
    image.width > 0
      ? image.width
      : 1600;

  const height =
    "height" in image &&
    typeof image.height === "number" &&
    image.height > 0
      ? image.height
      : 600;

  return {
    url,
    alt,
    width,
    height,
  };
}

// ==========================================
// Banner Normalization
// ==========================================

function normalizeBanner(
  banner: WordPressBanner,
): HomepageBanner | null {
  const desktopImage =
    normalizeImage(
      banner.desktop_image,
    );

  const mobileImage =
    normalizeImage(
      banner.mobile_image,
    );

  const primaryImage =
    desktopImage ?? mobileImage;

  if (!primaryImage) {
    return null;
  }

  return {
    id: banner.id,

    position: banner.position,

    heading: banner.heading || "",

    subtitle: banner.subtitle || "",

    buttonText: banner.button_text || "",

    href: normalizeNavigationLink(
      banner.link,
    ),

    target:
      banner.target === "_blank"
        ? "_blank"
        : "_self",

    sortOrder: banner.sort_order,

    desktopImage: primaryImage,

    mobileImage,
  };
}

// ==========================================
// Retrieve Homepage Banners
// ==========================================

export const getHomepageBanners = cache(
  async (): Promise<HomepageBanner[]> => {
    const response = await getBanners();

    return response.items
      .map(normalizeBanner)
      .filter(
        (banner): banner is HomepageBanner =>
          banner !== null,
      )
      .sort(
        (a, b) =>
          a.sortOrder - b.sortOrder ||
          a.id - b.id,
      );
  },
);

// ==========================================
// Hero Banners
// ==========================================

export async function getHomepageHeroBanners(
  limit = 8,
): Promise<HomepageBanner[]> {
  const banners =
    await getHomepageBanners();

  return banners
    .filter(
      (banner) =>
        banner.position === "hero",
    )
    .slice(0, Math.min(limit, 12));
}

// ==========================================
// Promotional Banners
// ==========================================

export async function getHomepageSectionBanners(
  section: HomepageSection,
): Promise<HomepageBanner[]> {
  const banners =
    await getHomepageBanners();

  const position =
    section.banner_position;

  const limit = Math.min(
    Math.max(section.item_limit || 3, 1),
    12,
  );

  // Individual homepage middle and bottom banners.

  const isSpecificPosition =
    HOMEPAGE_BANNER_POSITIONS.some(
      (item) => item === position,
    );

  if (isSpecificPosition) {
    return banners
      .filter(
        (banner) =>
          banner.position === position,
      )
      .slice(0, limit);
  }

  // Combined promotional banner grid.

  return PROMOTIONAL_POSITIONS
    .flatMap((item) => {
      const banner = banners.find(
        (entry) =>
          entry.position === item,
      );

      return banner ? [banner] : [];
    })
    .slice(0, limit);
}
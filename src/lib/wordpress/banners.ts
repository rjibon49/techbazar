import "server-only";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import { CACHE_TAGS } from "@/lib/cache/tags";

import { wordpressGet } from "./client";

import { bannersSchema } from "./schemas";

import type {
  SiteBanner,
  BannerPosition,
  BannerResponse,
} from "@/types/wordpress";

interface BannerQuery {
  position?: BannerPosition;

  categoryId?: number;
}

// ==========================================
// Retrieve Active Banners
// ==========================================

export async function getBanners(
  query: BannerQuery = {},
): Promise<BannerResponse> {
  "use cache";

  cacheLife({
    stale: 30,
    revalidate: 60,
    expire: 120,
  });

  cacheTag(CACHE_TAGS.BANNERS);

  return wordpressGet(
    "banners",
    bannersSchema,
    {
      params: {
        position: query.position,

        category_id: query.categoryId,
      },
    },
  );
}

// ==========================================
// Hero Slider
// ==========================================

export async function getHeroBanners():
  Promise<SiteBanner[]> {
  const response = await getBanners({
    position: "hero",
  });

  return response.items;
}

// ==========================================
// Retrieve Banners by Position
// ==========================================

export async function getBannersByPosition(
  position: BannerPosition,
): Promise<SiteBanner[]> {
  const response = await getBanners({
    position,
  });

  return response.items;
}

// ==========================================
// Category-specific Banner
// ==========================================

export async function getCategoryBanners(
  categoryId: number,
): Promise<SiteBanner[]> {
  const response = await getBanners({
    position: "category_top",
    categoryId,
  });

  return response.items;
}

// ==========================================
// Safe Banner Retrieval
// ==========================================

export async function getBannersSafe(
  query: BannerQuery = {},
): Promise<BannerResponse> {
  try {
    return await getBanners(query);
  } catch {
    console.warn(
      "[TechBazar] Banners unavailable",
    );

    return {
      count: 0,
      items: [],
    };
  }
}
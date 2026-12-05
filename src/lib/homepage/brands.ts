import "server-only";

import { decode } from "he";

import {
  getBrands,
} from "@/lib/woocommerce/brands";

import {
  getSafeProductImage,
} from "@/lib/product/images";

import {
  normalizeInteger,
} from "./config";

import type {
  HomepageSection,
} from "./types";

// ==========================================
// Homepage Brand Type
// ==========================================

export interface HomepageBrand {
  id: number;

  name: string;

  slug: string;

  count: number;

  image: string | null;

  imageAlt: string;

  href: string;
}

// ==========================================
// Normalize Brand Slug
// ==========================================

function normalizeBrandSlug(
  value: string,
): string | null {
  let slug = value.trim();

  if (!slug) {
    return null;
  }

  // Decode existing percent-encoded slugs
  // to prevent double URL encoding.

  try {
    slug = decodeURIComponent(slug);
  } catch {
    return null;
  }

  if (
    !slug ||
    slug.length > 600 ||
    slug === "." ||
    slug === ".." ||
    /[/\\?#\u0000-\u001F\u007F]/.test(slug)
  ) {
    return null;
  }

  return slug;
}

// ==========================================
// Build Internal Brand Archive URL
// ==========================================

function buildBrandPath(
  slug: string,
): string {
  return `/product-brand/${encodeURIComponent(
    slug,
  )}`;
}

// ==========================================
// Normalize Brand Product Count
// ==========================================

function normalizeBrandCount(
  count: number,
): number {
  return (
    Number.isSafeInteger(count) &&
    count >= 0
  )
    ? count
    : 0;
}

// ==========================================
// Homepage Brand Retrieval
// ==========================================

export async function getHomepageSectionBrands(
  section: HomepageSection,
): Promise<HomepageBrand[]> {
  // Only process brand sections.

  if (section.type !== "brands") {
    return [];
  }

  // ========================================
  // Validate Section Item Limit
  // ========================================

  const limit = normalizeInteger(
    section.item_limit,
    12,
    1,
    48,
  );

  // ========================================
  // Retrieve WooCommerce Brands
  // ========================================

  const response =
    await getBrands({
      page: 1,

      perPage: limit,

      hideEmpty: true,

      order: "asc",

      orderBy: "name",
    });

  // ========================================
  // Normalize and Deduplicate Brands
  // ========================================

  const seenIds =
    new Set<number>();

  const seenSlugs =
    new Set<string>();

  const brands: HomepageBrand[] = [];

  for (const brand of response.items) {
    // Validate brand ID.

    if (
      !Number.isSafeInteger(brand.id) ||
      brand.id <= 0 ||
      seenIds.has(brand.id)
    ) {
      continue;
    }

    // Normalize brand name.

    const name =
      decode(brand.name).trim();

    if (!name) {
      continue;
    }

    // Validate and normalize slug.

    const slug =
      normalizeBrandSlug(
        brand.slug,
      );

    if (
      !slug ||
      seenSlugs.has(slug)
    ) {
      continue;
    }

    // Register valid brand.

    seenIds.add(brand.id);

    seenSlugs.add(slug);

    // Generate the internal Next.js
    // brand archive URL.

    const href =
      buildBrandPath(slug);

    // Normalize image alternative text.

    const imageAlt =
      decode(
        brand.image?.alt || name,
      ).trim() || name;

    brands.push({
      id: brand.id,

      name,

      slug,

      count:
        normalizeBrandCount(
          brand.count,
        ),

      image:
        getSafeProductImage(
          brand.image?.src,
        ),

      imageAlt,

      href,
    });

    // Enforce configured section limit.

    if (brands.length >= limit) {
      break;
    }
  }

  return brands;
}
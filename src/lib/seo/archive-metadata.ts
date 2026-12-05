import "server-only";

import type { Metadata } from "next";

import {
  absoluteSiteUrl,
  SEO_CONFIG,
} from "./config";

import {
  buildShopUrl,
} from "@/lib/shop/query";

import {
  countShopFilters,
} from "@/lib/shop/filters/query";

import {
  DEFAULT_SHOP_SORT,
  normalizeShopSort,
} from "@/lib/shop/sorting";

import {
  SHOP_CONFIG,
} from "@/lib/shop/config";

import type {
  ShopQuery,
  ShopProductResult,
} from "@/lib/shop/types";

// ==========================================
// Archive Metadata Configuration
// ==========================================

interface ArchiveMetadataOptions {
  title: string;

  description: string;

  basePath: string;

  query: ShopQuery;

  resultStatus?:
    ShopProductResult["status"];

  image?: string | null;
}

// ==========================================
// Normalize Meta Description
// ==========================================

function normalizeDescription(
  description: string,
): string {
  const clean = description
    .replace(/\s+/g, " ")
    .trim();

  if (clean.length <= 160) {
    return clean;
  }

  const shortened =
    clean.slice(0, 157);

  const boundary =
    shortened.lastIndexOf(" ");

  return (
    boundary > 100
      ? shortened.slice(0, boundary)
      : shortened
  ) + "...";
}

// ==========================================
// Determine Archive Indexing Policy
// ==========================================

export function isArchiveIndexable(
  query: ShopQuery,

  resultStatus?:
    ShopProductResult["status"],
): boolean {
  const hasFilters =
    countShopFilters(
      query.filters,
    ) > 0;

  const defaultSort =
    normalizeShopSort(
      query.sort,
    ) === DEFAULT_SHOP_SORT;

  const defaultPageSize =
    query.perPage ===
    SHOP_CONFIG.defaultPageSize;

  const validCollection =
    resultStatus === undefined ||
    resultStatus === "ready";

  return (
    !hasFilters &&
    defaultSort &&
    defaultPageSize &&
    validCollection
  );
}

// ==========================================
// Build Archive Metadata
// ==========================================

export function buildArchiveMetadata({
  title,

  description,

  basePath,

  query,

  resultStatus,

  image,
}: ArchiveMetadataOptions): Metadata {
  const pageTitle =
    query.page > 1
      ? `${title} — Page ${query.page}`
      : title;

  const canonical =
    absoluteSiteUrl(
      buildShopUrl(
        query,
        basePath,
      ),
    );

  const metaDescription =
    normalizeDescription(
      description,
    );

  const index =
    isArchiveIndexable(
      query,
      resultStatus,
    );

  return {
    title: pageTitle,

    description: metaDescription,

    alternates: {
      canonical,
    },

    robots: {
      index,

      follow: true,
    },

    openGraph: {
      type: "website",

      siteName:
        SEO_CONFIG.siteName,

      locale:
        SEO_CONFIG.locale,

      title:
        `${pageTitle} | ${SEO_CONFIG.siteName}`,

      description:
        metaDescription,

      url:
        canonical,

      ...(image
        ? {
            images: [
              {
                url: image,

                alt: title,
              },
            ],
          }
        : {}),
    },

    twitter: {
      card: image
        ? "summary_large_image"
        : "summary",

      title:
        `${pageTitle} | ${SEO_CONFIG.siteName}`,

      description:
        metaDescription,

      ...(image
        ? {
            images: [image],
          }
        : {}),
    },
  };
}

// ==========================================
// Unavailable Archive Metadata
// ==========================================

export function buildUnavailableArchiveMetadata(
  title: string,
): Metadata {
  return {
    title,

    robots: {
      index: false,

      follow: true,
    },

    alternates: {
      canonical: null,
    },
  };
}
import "server-only";

import type { Metadata } from "next";

import { env } from "@/config/env";

import {
  absoluteSiteUrl,
  SEO_CONFIG,
} from "./config";

import type {
  ProductDetails,
} from "@/lib/product-details/types";

// ==========================================
// Product Indexing Policy
// ==========================================

export function isProductIndexable(
  details: ProductDetails,
): boolean {
  return (
    env.APP_ENV === "production" &&
    env.ENABLE_SEARCH_INDEXING &&
    details.product.is_password_protected !== true
  );
}

// ==========================================
// Product Meta Description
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

  const shortened = clean.slice(0, 157);

  const boundary = shortened.lastIndexOf(" ");

  return (
    boundary > 100
      ? shortened.slice(0, boundary)
      : shortened
  ) + "...";
}

// ==========================================
// Build Product Metadata
// ==========================================

export function buildProductMetadata(
  details: ProductDetails,
): Metadata {
  const canonical =
    absoluteSiteUrl(details.href);

  const isProtected =
    details.product.is_password_protected === true;

  const description = normalizeDescription(
    isProtected
      ? `Explore ${details.name} at ${SEO_CONFIG.siteName}.`
      : (
          details.shortDescription ||
          details.description ||
          `Explore ${details.name} at ${SEO_CONFIG.siteName}.`
        ),
  );

  const image =
    isProtected
      ? undefined
      : details.images[0];

  const index =
    isProductIndexable(details);

  const socialTitle =
    `${details.name} | ${SEO_CONFIG.siteName}`;

  return {
    title: details.name,

    description,

    alternates: {
      canonical,
    },

    robots: {
      index,

      follow: index,

      googleBot: {
        index,

        follow: index,

        ...(index
          ? {
              "max-image-preview": "large",
              "max-snippet": -1,
              "max-video-preview": -1,
            }
          : {}),
      },
    },

    openGraph: {
      type: "website",

      siteName: SEO_CONFIG.siteName,

      locale: SEO_CONFIG.locale,

      title: socialTitle,

      description,

      url: canonical,

      ...(image
        ? {
            images: [
              {
                url: image.src,

                alt: image.alt || details.name,
              },
            ],
          }
        : {}),
    },

    twitter: {
      card: image
        ? "summary_large_image"
        : "summary",

      title: socialTitle,

      description,

      ...(image
        ? {
            images: [image.src],
          }
        : {}),
    },
  };
}

// ==========================================
// Unavailable Product Metadata
// ==========================================

export function buildUnavailableProductMetadata(
  title: string,
): Metadata {
  return {
    title,

    robots: {
      index: false,

      follow: false,

      googleBot: {
        index: false,

        follow: false,
      },
    },

    alternates: {
      canonical: null,
    },
  };
}
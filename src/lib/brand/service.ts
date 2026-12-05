import "server-only";

import { cache } from "react";

import { decode } from "he";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import {
  CACHE_TAGS,
} from "@/lib/cache/tags";

import {
  wooCommerceGet,
} from "@/lib/woocommerce/client";

import {
  wooBrandSchema,
} from "@/lib/woocommerce/brands";

import {
  WooCommerceError,
} from "@/lib/woocommerce/errors";

import {
  getSafeProductImage,
} from "@/lib/product/images";

import type {
  BrandArchiveResult,
} from "./types";

// ==========================================
// Validate Brand Slug
// ==========================================

export function normalizeBrandSlug(
  value: string,
): string | null {
  const slug = value.trim();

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
// Normalize Description
// ==========================================

function normalizeDescription(
  description?: string | null,
): string {
  return decode(
    (description ?? "").replace(
      /<[^>]*>/g,
      " ",
    ),
  )
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 4000);
}

// ==========================================
// Safe Slug Decoding
// ==========================================

function safeDecodeSlug(
  slug: string,
): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

// ==========================================
// Cached Single Brand Retrieval
// ==========================================

async function getBrandBySlug(
  slug: string,
) {
  "use cache";

  cacheLife({
    stale: 300,

    revalidate: 1800,

    expire: 3600,
  });

  cacheTag(CACHE_TAGS.BRANDS);

  const response =
    await wooCommerceGet<unknown>(
      `products/brands/${encodeURIComponent(
        slug,
      )}`,

      {
        namespace: "store",
      },
    );

  const result =
    wooBrandSchema.safeParse(
      response.data,
    );

  if (!result.success) {
    throw new WooCommerceError(
      "Invalid brand response structure",

      502,

      "INVALID_BRAND_DATA",
    );
  }

  return result.data;
}

// ==========================================
// Resolve Brand Archive
// ==========================================

export const getBrandArchive = cache(
  async (
    value: string,
  ): Promise<BrandArchiveResult> => {
    const slug =
      normalizeBrandSlug(value);

    if (!slug) {
      return {
        status: "not_found",
      };
    }

    try {
      const brand =
        await getBrandBySlug(slug);

      const actualSlug =
        safeDecodeSlug(brand.slug);

      // Prevent numeric identifier aliases
      // from resolving to unrelated slugs.

      if (
        actualSlug !==
        safeDecodeSlug(slug)
      ) {
        return {
          status: "not_found",
        };
      }

      const name =
        decode(brand.name).trim();

      return {
        status: "ready",

        brand: {
          id: brand.id,

          name,

          slug: brand.slug,

          description:
            normalizeDescription(
              brand.description,
            ),

          count:
            Math.max(
              brand.count ?? 0,
              0,
            ),

          image:
            getSafeProductImage(
              brand.image?.src,
            ),

          imageAlt:
            decode(
              brand.image?.alt ||
              name,
            ),

          href:
            `/product-brand/${encodeURIComponent(
              actualSlug,
            )}`,
        },
      };
    } catch (error) {
      if (
        error instanceof WooCommerceError
      ) {
        const details =
          error as Error & {
            status?: number;

            statusCode?: number;

            code?: string;
          };

        const status =
          details.status ??
          details.statusCode;

        if (status === 404) {
          return {
            status: "not_found",
          };
        }
      }

      return {
        status: "unavailable",
      };
    }
  },
);
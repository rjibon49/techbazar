import "server-only";

import { z } from "zod";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import {
  CACHE_TAGS,
} from "@/lib/cache/tags";

import {
  wooCommerceGet,
} from "./client";

import {
  WooCommerceError,
} from "./errors";

// ==========================================
// Attribute Schema
// ==========================================

const attributeSchema = z.object({
  id: z.number().int().positive(),

  name: z.string(),

  taxonomy: z.string(),

  type: z.string().optional(),

  order: z.string().optional(),

  has_archives: z.boolean().optional(),
});

// ==========================================
// Attribute Term Schema
// ==========================================

const attributeTermSchema = z.object({
  id: z.number().int().positive(),

  name: z.string(),

  slug: z.string(),

  count: z.number()
    .int()
    .nonnegative()
    .default(0),
});

const attributesSchema =
  z.array(attributeSchema);

const attributeTermsSchema =
  z.array(attributeTermSchema);

export type WooAttribute =
  z.infer<typeof attributeSchema>;

export type WooAttributeTerm =
  z.infer<typeof attributeTermSchema>;

// ==========================================
// Retrieve Global Attributes
// ==========================================

export async function getProductAttributes():
  Promise<WooAttribute[]> {
  "use cache";

  cacheLife({
    stale: 300,
    revalidate: 1800,
    expire: 3600,
  });

  cacheTag(CACHE_TAGS.PRODUCTS);

  const response =
    await wooCommerceGet<unknown>(
      "products/attributes",
      {
        namespace: "store",
      },
    );

  const result =
    attributesSchema.safeParse(
      response.data,
    );

  if (!result.success) {
    throw new WooCommerceError(
      "Invalid product attribute data",
      502,
      "INVALID_ATTRIBUTE_DATA",
    );
  }

  return result.data.filter(
    (attribute) =>
      /^pa_[a-z0-9_-]{1,50}$/.test(
        attribute.taxonomy,
      ),
  );
}

// ==========================================
// Retrieve Attribute Terms
// ==========================================

export async function getProductAttributeTerms(
  attributeId: number,
): Promise<WooAttributeTerm[]> {
  "use cache";

  cacheLife({
    stale: 300,
    revalidate: 1800,
    expire: 3600,
  });

  cacheTag(CACHE_TAGS.PRODUCTS);

  if (
    !Number.isSafeInteger(attributeId) ||
    attributeId <= 0
  ) {
    throw new WooCommerceError(
      "Invalid product attribute ID",
      400,
      "INVALID_ATTRIBUTE_ID",
    );
  }

  const response =
    await wooCommerceGet<unknown>(
      `products/attributes/${attributeId}/terms`,
      {
        namespace: "store",

        params: {
          hide_empty: true,

          per_page: 100,

          page: 1,
        },
      },
    );

  const result =
    attributeTermsSchema.safeParse(
      response.data,
    );

  if (!result.success) {
    throw new WooCommerceError(
      "Invalid attribute term data",
      502,
      "INVALID_ATTRIBUTE_TERM_DATA",
    );
  }

  return result.data.slice(0, 100);
}
import "server-only";

import { z } from "zod";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import {
  wooCommerceGet,
} from "./client";

import {
  WooCommerceError,
} from "./errors";

import {
  CACHE_TAGS,
} from "@/lib/cache/tags";

// ==========================================
// Brand Image Schema
// ==========================================

const brandImageSchema = z.object({
  id: z.number().int().nonnegative(),

  src: z.string(),

  thumbnail: z.string().optional(),

  alt: z.string().default(""),
});

// ==========================================
// WooCommerce Brand Schema
// ==========================================

export const wooBrandSchema = z.object({
  id: z.number().int().positive(),

  name: z.string(),

  slug: z.string().min(1),

  description: z.string().default(""),

  parent: z.number().int().nonnegative().default(0),

  count: z.number().int().nonnegative(),

  image: brandImageSchema
    .nullable()
    .optional(),

  review_count: z.number()
    .int()
    .nonnegative()
    .optional(),

  permalink: z.string().default(""),
});

const wooBrandsSchema =
  z.array(wooBrandSchema);

export type WooBrand = z.infer<
  typeof wooBrandSchema
>;

// ==========================================
// Brand Query
// ==========================================

export interface WooBrandQuery {
  page?: number;

  perPage?: number;

  hideEmpty?: boolean;

  order?: "asc" | "desc";

  orderBy?: "name" | "slug" | "count";

  search?: string;
}

// ==========================================
// Retrieve WooCommerce Brands
// ==========================================

export async function getBrands(
  query: WooBrandQuery = {},
) {
  "use cache";

  cacheLife({
    stale: 300,

    revalidate: 1800,

    expire: 3600,
  });

  cacheTag(CACHE_TAGS.BRANDS);

  const page =
    Number.isSafeInteger(query.page)
      ? Math.min(
          Math.max(query.page ?? 1, 1),
          100,
        )
      : 1;

  const perPage =
    Number.isSafeInteger(query.perPage)
      ? Math.min(
          Math.max(query.perPage ?? 12, 1),
          100,
        )
      : 12;

  const response =
    await wooCommerceGet<unknown>(
      "products/brands",
      {
        namespace: "store",

        params: {
          page,

          per_page: perPage,

          hide_empty:
            query.hideEmpty ?? true,

          order:
            query.order ?? "asc",

          orderby:
            query.orderBy ?? "name",

          search:
            query.search?.trim() || undefined,
        },
      },
    );

  const parsed =
    wooBrandsSchema.safeParse(
      response.data,
    );

  if (!parsed.success) {
    throw new WooCommerceError(
      "Invalid WooCommerce brand data",
      502,
      "INVALID_BRAND_DATA",
    );
  }

  return {
    items: parsed.data,

    total: response.total,

    totalPages: response.totalPages,
  };
}
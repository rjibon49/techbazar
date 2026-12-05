import { z } from "zod";

import {
  storeProductSchema,
} from "@/lib/woocommerce/schemas";

import {
  MAX_WISHLIST_ITEMS,
  wishlistProductIdSchema,
} from "./schemas";

// ==========================================
// Wishlist Catalog Request
// ==========================================

export const wishlistCatalogRequestSchema =
  z
    .object({
      ids: z
        .array(wishlistProductIdSchema)
        .min(1)
        .max(MAX_WISHLIST_ITEMS),
    })
    .strict();

// ==========================================
// Wishlist Catalog Response
// ==========================================

export const wishlistCatalogResponseSchema =
  z.object({
    products: z
      .array(storeProductSchema)
      .max(MAX_WISHLIST_ITEMS),

    unavailableIds: z
      .array(wishlistProductIdSchema)
      .max(MAX_WISHLIST_ITEMS),
  });

// ==========================================
// Wishlist Catalog Types
// ==========================================

export type WishlistCatalogResponse =
  z.infer<
    typeof wishlistCatalogResponseSchema
  >;
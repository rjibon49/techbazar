import { z } from "zod";

import {
  MAX_WISHLIST_ITEMS,
  wishlistProductIdSchema,
} from "./schemas";

// ==========================================
// Account Wishlist Revision
// ==========================================

export const accountWishlistRevisionSchema =
  z.number()
    .int()
    .nonnegative()
    .max(Number.MAX_SAFE_INTEGER);

// ==========================================
// Account Wishlist Item
// ==========================================

export const accountWishlistItemSchema =
  z.object({
    id: wishlistProductIdSchema,

    addedAt: z.iso.datetime(),
  });

// ==========================================
// Account Wishlist Response
// ==========================================

export const accountWishlistResponseSchema =
  z.object({
    revision:
      accountWishlistRevisionSchema,

    updatedAt:
      z.iso.datetime().nullable(),

    items: z
      .array(accountWishlistItemSchema)
      .max(MAX_WISHLIST_ITEMS),
  })
  .strict();

// ==========================================
// Account Wishlist Update
// ==========================================

export const accountWishlistUpdateSchema =
  z.object({
    revision:
      accountWishlistRevisionSchema.max(
        Number.MAX_SAFE_INTEGER - 1,
      ),

    productIds: z
      .array(wishlistProductIdSchema)
      .max(MAX_WISHLIST_ITEMS),
  })
  .strict();

// ==========================================
// Account Wishlist Scope
// ==========================================

export const accountWishlistScopeSchema =
  z.string()
    .regex(/^[a-f0-9]{64}$/);

// ==========================================
// Individual Wishlist Operations
// ==========================================

export const accountWishlistActionSchema =
  z.discriminatedUnion("action", [
    z.object({
      action: z.literal("add"),

      scope:
        accountWishlistScopeSchema,

      productId:
        wishlistProductIdSchema,
    }).strict(),

    z.object({
      action: z.literal("remove"),

      scope:
        accountWishlistScopeSchema,

      productId:
        wishlistProductIdSchema,
    }).strict(),

    z.object({
      action: z.literal("clear"),

      scope:
        accountWishlistScopeSchema,
    }).strict(),

    z.object({
      action: z.literal("merge"),

      scope:
        accountWishlistScopeSchema,

      productIds: z
        .array(wishlistProductIdSchema)
        .max(MAX_WISHLIST_ITEMS),
    }).strict(),
  ]);

// ==========================================
// Public Account Wishlist Response
// ==========================================

export const accountWishlistGatewaySchema =
  accountWishlistResponseSchema.extend({
    ownerId:
      wishlistProductIdSchema,

    scope:
      accountWishlistScopeSchema,
  });

// ==========================================
// Inferred Types
// ==========================================

export type AccountWishlistItem =
  z.infer<
    typeof accountWishlistItemSchema
  >;

export type AccountWishlistResponse =
  z.infer<
    typeof accountWishlistResponseSchema
  >;

export type AccountWishlistUpdate =
  z.infer<
    typeof accountWishlistUpdateSchema
  >;

export type AccountWishlistAction =
  z.infer<
    typeof accountWishlistActionSchema
  >;

export type AccountWishlistGatewayResponse =
  z.infer<
    typeof accountWishlistGatewaySchema
  >;
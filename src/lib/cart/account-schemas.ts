import { z } from "zod";

import {
  addCartItemSchema,
  cartCouponInputSchema,
} from "./mutation-schemas";

// ==========================================
// Account Cart Configuration
// ==========================================

export const ACCOUNT_CART_CONFIG = {
  maximumItems: 100,

  maximumCoupons: 20,

  maximumBodyBytes: 16384,

  maximumWritableRevision:
    Number.MAX_SAFE_INTEGER - 1,
} as const;

// ==========================================
// Account Cart Revision
// ==========================================

export const accountCartRevisionSchema = z
  .number()
  .int()
  .nonnegative()
  .max(Number.MAX_SAFE_INTEGER);

// ==========================================
// Account Cart Item
// ==========================================

export const accountCartItemSchema =
  addCartItemSchema.extend({
    variation:
      addCartItemSchema.shape.variation
        .default([]),
  });

// ==========================================
// Account Cart Snapshot
// ==========================================

export const accountCartSnapshotSchema =
  z.object({
    items: z
      .array(accountCartItemSchema)
      .max(
        ACCOUNT_CART_CONFIG.maximumItems,
      ),

    coupons: z
      .array(
        cartCouponInputSchema.shape.code,
      )
      .max(
        ACCOUNT_CART_CONFIG.maximumCoupons,
      ),
  })
  .strict();

// ==========================================
// Account Cart Response
// ==========================================

export const accountCartResponseSchema =
  accountCartSnapshotSchema.extend({
    revision:
      accountCartRevisionSchema,

    updatedAt: z
      .iso
      .datetime()
      .nullable(),
  });

// ==========================================
// Account Cart Update
// ==========================================

export const accountCartUpdateSchema =
  accountCartSnapshotSchema.extend({
    revision: accountCartRevisionSchema.max(
      ACCOUNT_CART_CONFIG.maximumWritableRevision,
    ),
  });

// ==========================================
// Account Cart Types
// ==========================================

export type AccountCartItem =
  z.infer<typeof accountCartItemSchema>;

export type AccountCartSnapshot =
  z.infer<typeof accountCartSnapshotSchema>;

export type AccountCartResponse =
  z.infer<typeof accountCartResponseSchema>;

export type AccountCartUpdate =
  z.infer<typeof accountCartUpdateSchema>;

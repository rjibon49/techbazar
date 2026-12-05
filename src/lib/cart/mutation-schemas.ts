import { z } from "zod";

// ==========================================
// Common Mutation Validation
// ==========================================

export const MAX_CART_QUANTITY = 9999;

const productIdSchema = z
  .number()
  .int()
  .positive()
  .max(Number.MAX_SAFE_INTEGER);

const quantitySchema = z
  .number()
  .int()
  .min(1)
  .max(MAX_CART_QUANTITY);

const cartItemKeySchema = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[A-Za-z0-9_-]+$/);

// ==========================================
// Variation Attribute Input
// ==========================================

const variationAttributeSchema = z
  .object({
    attribute: z
      .string()
      .trim()
      .min(1)
      .max(200),

    value: z
      .string()
      .trim()
      .min(1)
      .max(500),
  })
  .strict();

// ==========================================
// Add Cart Item
// ==========================================

export const addCartItemSchema = z
  .object({
    id: productIdSchema,

    quantity: quantitySchema,

    variation: z
      .array(variationAttributeSchema)
      .max(30)
      .optional(),
  })
  .strict();

// ==========================================
// Update Cart Item
// ==========================================

export const updateCartItemSchema = z
  .object({
    key: cartItemKeySchema,

    quantity: quantitySchema,
  })
  .strict();

// ==========================================
// Remove Cart Item
// ==========================================

export const removeCartItemSchema = z
  .object({
    key: cartItemKeySchema,
  })
  .strict();

// ==========================================
// Inferred Types
// ==========================================

export type AddCartItemInput = z.infer<
  typeof addCartItemSchema
>;

export type UpdateCartItemInput = z.infer<
  typeof updateCartItemSchema
>;

export type RemoveCartItemInput = z.infer<
  typeof removeCartItemSchema
>;

// ==========================================
// Phase 10.6 — Coupon Validation
// ==========================================

export const cartCouponInputSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .refine(
        (value) =>
          !/[\u0000-\u001F\u007F]/.test(value),
        "Invalid coupon code",
      ),
  })
  .strict();

export type CartCouponInput = z.infer<
  typeof cartCouponInputSchema
>;
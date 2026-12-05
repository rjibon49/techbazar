import { z } from "zod";

import {
  storeProductSchema,
} from "@/lib/woocommerce/schemas";

import {
  buildProductPath,
} from "@/lib/product-details/paths";

// ==========================================
// Common Cart Schemas
// ==========================================

const minorAmountSchema = z
  .string()
  .regex(/^-?\d+$/);

// Shipping amounts may be null until
// WooCommerce calculates shipping.

const nullableMinorAmountSchema =
  minorAmountSchema.nullable();

const currencySchema = z.object({
  currency_code: z
    .string()
    .regex(/^[A-Z]{3}$/),

  currency_symbol: z.string(),

  currency_minor_unit: z
    .number()
    .int()
    .min(0)
    .max(6),

  currency_decimal_separator: z.string(),

  currency_thousand_separator: z.string(),

  currency_prefix: z.string(),

  currency_suffix: z.string(),
});

// ==========================================
// Quantity Limits
// ==========================================

export const cartQuantityLimitsSchema = z.object({
  minimum: z.number().int().nonnegative(),

  maximum: z.number().int().nonnegative(),

  multiple_of: z.number().int().positive(),

  editable: z.boolean(),
});

// ==========================================
// Cart Product Image
// ==========================================

export const cartImageSchema = z.object({
  id: z.number().int().nonnegative(),

  src: z.url().refine(
    (value) =>
      new URL(value).protocol === "https:" ||
      new URL(value).protocol === "http:",
    "Invalid image protocol",
  ),

  alt: z.string(),

  thumbnail: z.url().optional(),

  name: z.string().optional(),
});

// ==========================================
// Cart Variation Attributes
// ==========================================

export const cartVariationSchema = z.object({
  attribute: z.string(),

  value: z.string(),
});

// ==========================================
// Cart Item Prices
// ==========================================

export const cartItemPricesSchema =
  currencySchema.extend({
    price: minorAmountSchema,

    regular_price: minorAmountSchema,

    sale_price: minorAmountSchema,
  });

// ==========================================
// Cart Item Totals
// ==========================================

export const cartItemTotalsSchema =
  currencySchema.extend({
    line_subtotal: minorAmountSchema,

    line_subtotal_tax: minorAmountSchema,

    line_total: minorAmountSchema,

    line_total_tax: minorAmountSchema,
  });

// ==========================================
// Cart Item
// ==========================================

export const cartItemSchema = z.object({
  key: z.string().min(1).max(200),

  id: z.number().int().positive(),

  quantity: z.number().int().positive(),

  name: z.string(),

  sku: z.string(),

  permalink: z.url(),

  quantity_limits: cartQuantityLimitsSchema,

  images: z.array(cartImageSchema),

  variation: z.array(cartVariationSchema),

  prices: cartItemPricesSchema,

  totals: cartItemTotalsSchema,

  sold_individually: z.boolean(),

  backorders_allowed: z.boolean(),

  low_stock_remaining: z
    .number()
    .int()
    .nonnegative()
    .nullable()
    .optional(),
});

// ==========================================
// Cart Totals
// ==========================================

export const cartTotalsSchema =
  currencySchema.extend({
    total_items: minorAmountSchema,

    total_items_tax: minorAmountSchema,

    total_fees: minorAmountSchema,

    total_fees_tax: minorAmountSchema,

    total_discount: minorAmountSchema,

    total_discount_tax: minorAmountSchema,

    total_shipping: nullableMinorAmountSchema,

    total_shipping_tax: nullableMinorAmountSchema,

    total_price: minorAmountSchema,

    total_tax: minorAmountSchema,
  });

// ==========================================
// Cart Coupon
// ==========================================

export const cartCouponSchema = z.object({
  code: z.string(),

  discount_type: z.string(),

  totals: currencySchema.extend({
    total_discount: minorAmountSchema,

    total_discount_tax: minorAmountSchema,
  }),
});

// ==========================================
// Cart Errors
// ==========================================

export const cartErrorSchema = z.object({
  code: z.string(),

  message: z.string(),
});

// ==========================================
// Phase 10.6 — Cart Cross-sells
// ==========================================

const MAX_CART_CROSS_SELLS = 6;

export const cartCrossSellsSchema = z
  .unknown()
  .optional()
  .transform((value) => {
    const products: z.infer<
      typeof storeProductSchema
    >[] = [];

    if (!Array.isArray(value)) {
      return products;
    }

    const seen = new Set<number>();

    for (const candidate of value.slice(0, 100)) {
      if (
        products.length >= MAX_CART_CROSS_SELLS
      ) {
        break;
      }

      const parsed =
        storeProductSchema.safeParse(
          candidate,
        );

      if (!parsed.success) {
        continue;
      }

      const product = parsed.data;

      if (
        !Number.isSafeInteger(product.id) ||
        product.id <= 0 ||
        seen.has(product.id) ||
        product.is_password_protected === true ||
        product.type === "variation" ||
        !buildProductPath(product.slug)
      ) {
        continue;
      }

      seen.add(product.id);

      products.push(product);
    }

    return products;
  });

// ==========================================
// Public Cart Response
// ==========================================

export const cartSchema = z.object({
  items: z.array(cartItemSchema),

  items_count: z.number().int().nonnegative(),

  totals: cartTotalsSchema,

  coupons: z.array(cartCouponSchema),

  needs_payment: z.boolean(),

  needs_shipping: z.boolean(),

  has_calculated_shipping: z.boolean(),

  errors: z.array(cartErrorSchema),

  cross_sells: cartCrossSellsSchema,
});

// ==========================================
// Inferred Types
// ==========================================

export type Cart = z.infer<
  typeof cartSchema
>;

export type CartItem = z.infer<
  typeof cartItemSchema
>;

export type CartTotals = z.infer<
  typeof cartTotalsSchema
>;

export type CartCoupon = z.infer<
  typeof cartCouponSchema
>;

export type CartQuantityLimits = z.infer<
  typeof cartQuantityLimitsSchema
>;

export type CartVariation = z.infer<
  typeof cartVariationSchema
>;

export type CartError = z.infer<
  typeof cartErrorSchema
>;
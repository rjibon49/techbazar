import { z } from "zod";

import { cartSchema } from "@/lib/cart/schemas";
import { emailSchema } from "@/lib/auth/schemas";

// ==========================================
// Common Address Fields
// ==========================================

const addressText = (maximum: number) =>
  z
    .string()
    .trim()
    .max(maximum)
    .refine(
      (value) => !/[\u0000-\u001F\u007F]/.test(value),
      "Invalid address value",
    );

const requiredText = (maximum: number) =>
  addressText(maximum).refine(
    (value) => value.length > 0,
    "This field is required",
  );

const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^(?:\+880|880|0)1[3-9][0-9]{8}$/,
    "Enter a valid Bangladesh mobile number",
  );

// ==========================================
// Customer Addresses
// ==========================================

export const shippingAddressSchema = z
  .object({
    first_name: requiredText(100),
    last_name: requiredText(100),
    company: addressText(100),
    address_1: requiredText(200),
    address_2: addressText(200),
    city: requiredText(100),
    state: requiredText(100),
    postcode: addressText(20),
    country: z.literal("BD"),
  })
  .strict();

export const billingAddressSchema =
  shippingAddressSchema
    .extend({
      email: emailSchema,
      phone: phoneSchema,
    })
    .strict();

// ==========================================
// Checkout Actions
// ==========================================

export const checkoutActionSchema =
  z.discriminatedUnion("action", [
    z.object({
      action: z.literal("update-address"),
      billing_address: billingAddressSchema,
      shipping_address: shippingAddressSchema,
    }).strict(),

    z.object({
      action: z.literal("select-shipping"),
      package_id: z.number().int().nonnegative(),
      rate_id: requiredText(200),
    }).strict(),

    z.object({
      action: z.literal("apply-coupon"),
      code: requiredText(200),
    }).strict(),

    z.object({
      action: z.literal("remove-coupon"),
      code: requiredText(200),
    }).strict(),
  ]);

// ==========================================
// WooCommerce Shipping Rates
// ==========================================

const minorAmountSchema = z
  .string()
  .regex(/^-?\d+$/);

export const shippingRateSchema = z.object({
  rate_id: z.string().min(1),
  name: z.string(),
  description: z.string().optional(),
  price: minorAmountSchema,
  taxes: minorAmountSchema,
  selected: z.boolean(),
  currency_code: z.string(),
  currency_symbol: z.string(),
  currency_minor_unit: z.number().int().min(0).max(6),
  currency_decimal_separator: z.string(),
  currency_thousand_separator: z.string(),
  currency_prefix: z.string(),
  currency_suffix: z.string(),
});

export const shippingPackageSchema = z.object({
  package_id: z.number().int().nonnegative(),
  name: z.string(),
  shipping_rates: z.array(shippingRateSchema),
});

// ==========================================
// Checkout Response
// ==========================================

export const checkoutResponseSchema =
  cartSchema.extend({
    shipping_rates: z.array(shippingPackageSchema),
  });

export type CheckoutAction =
  z.infer<typeof checkoutActionSchema>;

export type BillingAddress =
  z.infer<typeof billingAddressSchema>;

export type ShippingAddress =
  z.infer<typeof shippingAddressSchema>;

export type CheckoutResponse =
  z.infer<typeof checkoutResponseSchema>;
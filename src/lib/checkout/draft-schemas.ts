import { z } from "zod";

import {
  billingAddressSchema,
  shippingAddressSchema,
} from "./schemas";

import {
  checkoutShippingSelectionSchema,
} from "./validation";

// ==========================================
// Checkout Draft
// ==========================================

export const checkoutDraftSchema = z.object({
  billing_address: billingAddressSchema,

  shipping_address: shippingAddressSchema,

  separate_shipping: z.boolean(),

  shipping_methods: z
    .array(checkoutShippingSelectionSchema)
    .max(100),

  customer_note: z
    .string()
    .max(1000),

  accept_terms: z.boolean(),

}).strict();

// ==========================================
// Checkout Draft Revision
// ==========================================

export const checkoutDraftRevisionSchema = z
  .number()
  .int()
  .nonnegative()
  .max(Number.MAX_SAFE_INTEGER - 1);

// ==========================================
// Save Draft Request
// ==========================================

export const saveCheckoutDraftSchema = z.object({
  revision: checkoutDraftRevisionSchema,

  draft: checkoutDraftSchema,

}).strict();

// ==========================================
// Checkout Draft Response
// ==========================================

export const checkoutDraftResponseSchema =
  z.object({
    ownerId: z
      .number()
      .int()
      .positive(),

    revision: checkoutDraftRevisionSchema,

    draft: checkoutDraftSchema.nullable(),

    updatedAt: z
      .iso
      .datetime()
      .nullable(),

  }).strict();

// ==========================================
// Export Types
// ==========================================

export type CheckoutDraft =
  z.infer<typeof checkoutDraftSchema>;

export type SaveCheckoutDraft =
  z.infer<typeof saveCheckoutDraftSchema>;

export type CheckoutDraftResponse =
  z.infer<typeof checkoutDraftResponseSchema>;
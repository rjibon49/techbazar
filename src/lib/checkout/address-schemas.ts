import { z } from "zod";

import {
  billingAddressSchema,
  shippingAddressSchema,
} from "./schemas";

import {
  isValidBangladeshDistrict,
} from "./districts";

// ==========================================
// Saved Address Fields
// ==========================================

const savedText = (maximum: number) =>
  z.string().max(maximum);

// ==========================================
// Existing WooCommerce Addresses
// ==========================================

export const savedShippingAddressSchema =
  z.object({
    first_name: savedText(100),
    last_name: savedText(100),
    company: savedText(100),
    address_1: savedText(200),
    address_2: savedText(200),
    city: savedText(100),
    state: savedText(100),
    postcode: savedText(20),
    country: savedText(2),
  }).strict();

export const savedBillingAddressSchema =
  savedShippingAddressSchema
    .extend({
      email: savedText(254),
      phone: savedText(100),
    })
    .strict();

// ==========================================
// Saved Address Response
// ==========================================

export const customerAddressesSchema =
  z.object({
    ownerId: z
      .number()
      .int()
      .positive()
      .max(Number.MAX_SAFE_INTEGER),

    billing_address:
      savedBillingAddressSchema,

    shipping_address:
      savedShippingAddressSchema,
  }).strict();

// ==========================================
// Save Permanent Addresses
// ==========================================

export const saveCustomerAddressesSchema =
  z.object({
    billing_address:
      billingAddressSchema.refine(
        (address) =>
          isValidBangladeshDistrict(
            address.state,
          ),
        {
          path: ["state"],

          message:
            "Select a valid billing district.",
        },
      ),

    shipping_address:
      shippingAddressSchema.refine(
        (address) =>
          isValidBangladeshDistrict(
            address.state,
          ),
        {
          path: ["state"],

          message:
            "Select a valid shipping district.",
        },
      ),

    save_to_account: z.literal(true),
  }).strict();

// ==========================================
// Export Types
// ==========================================

export type SavedShippingAddress =
  z.infer<typeof savedShippingAddressSchema>;

export type SavedBillingAddress =
  z.infer<typeof savedBillingAddressSchema>;

export type CustomerAddresses =
  z.infer<typeof customerAddressesSchema>;

export type SaveCustomerAddresses =
  z.infer<typeof saveCustomerAddressesSchema>;
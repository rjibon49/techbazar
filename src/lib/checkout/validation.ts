import { z } from "zod";
import { billingAddressSchema, shippingAddressSchema } from "./schemas";
import { isValidBangladeshDistrict } from "./districts";

const validBilling = billingAddressSchema.refine(address => isValidBangladeshDistrict(address.state), { path: ["state"], message: "Select a valid billing district." });
const validShipping = shippingAddressSchema.refine(address => isValidBangladeshDistrict(address.state), { path: ["state"], message: "Select a valid shipping district." });
export const checkoutShippingSelectionSchema = z.object({
  package_id: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  rate_id: z.string().trim().min(1).max(200),
}).strict();
const reviewFields = z.object({
  billing_address: validBilling,
  shipping_address: validShipping,
  shipping_methods: z.array(checkoutShippingSelectionSchema).max(100),
  customer_note: z.string().trim().max(1000).refine(value => !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value), "Invalid order notes."),
  accept_terms: z.literal(true),
  expected_total: z.string().regex(/^\d{1,30}$/),
  expected_currency: z.string().regex(/^[A-Z]{3}$/),
}).strict();
const uniquePackages = (value: { shipping_methods: { package_id: number }[] }) => new Set(value.shipping_methods.map(method => method.package_id)).size === value.shipping_methods.length;
const uniquePackageError = { path: ["shipping_methods"], message: "Duplicate shipping package." };
export const checkoutReviewInputSchema = reviewFields.refine(uniquePackages, uniquePackageError);
export const finalizeCheckoutSchema = reviewFields.extend({ expected_cart_fingerprint: z.string().regex(/^[a-f0-9]{64}$/) }).strict().refine(uniquePackages, uniquePackageError);
export const checkoutValidationResponseSchema = z.object({
  validated: z.literal(true), ownerId: z.number().int().positive().nullable(),
  total: z.string().regex(/^\d+$/), currency: z.string().regex(/^[A-Z]{3}$/),
  validatedAt: z.iso.datetime(), paymentReady: z.literal(false),
  reviewReference: z.string().min(1).max(2048).optional(), reviewExpiresAt: z.iso.datetime().optional(),
}).strict();
export type CheckoutReviewInput = z.infer<typeof checkoutReviewInputSchema>;
export type FinalizeCheckoutInput = z.infer<typeof finalizeCheckoutSchema>;
export type CheckoutValidationResponse = z.infer<typeof checkoutValidationResponseSchema>;

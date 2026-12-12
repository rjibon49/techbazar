import { z } from "zod";

import {
  checkoutDraftSchema,
} from "./draft-schemas";

// ==========================================
// Guest Checkout Draft Configuration
// ==========================================

export const GUEST_DRAFT_CONFIG = {
  lifetimeSeconds: 60 * 60 * 24,

  maximumCookieBytes: 3800,

  maximumRevision:
    Number.MAX_SAFE_INTEGER - 1,
} as const;

// ==========================================
// Guest Checkout Draft Record
// ==========================================

export const guestDraftRecordSchema = z
  .object({
    version: z.literal(1),

    cartBinding: z
      .string()
      .regex(/^[a-f0-9]{64}$/),

    revision: z
      .number()
      .int()
      .positive()
      .max(
        GUEST_DRAFT_CONFIG.maximumRevision,
      ),

    draft: checkoutDraftSchema,

    issuedAt: z
      .number()
      .int()
      .positive(),

    expiresAt: z
      .number()
      .int()
      .positive(),
  })
  .strict();

// ==========================================
// Guest Draft API Response
// ==========================================

export const guestDraftResponseSchema = z
  .object({
    ownerId: z.null(),

    revision: z
      .number()
      .int()
      .nonnegative()
      .max(
        GUEST_DRAFT_CONFIG.maximumRevision,
      ),

    draft:
      checkoutDraftSchema.nullable(),

    updatedAt:
      z.iso.datetime().nullable(),
  })
  .strict();

// ==========================================
// Export Types
// ==========================================

export type GuestDraftRecord =
  z.infer<typeof guestDraftRecordSchema>;

export type GuestDraftResponse =
  z.infer<typeof guestDraftResponseSchema>;
import { z } from "zod";

import {
  accountCartUpdateSchema,
  accountCartResponseSchema,
  accountCartRevisionSchema,
} from "./account-schemas";

// ==========================================
// Migration Identifier
// ==========================================

export const cartMigrationKeySchema = z
  .string()
  .regex(/^[a-f0-9]{64}$/);

// ==========================================
// Migration Status Request
// ==========================================

export const cartMigrationStatusInputSchema =
  z.object({
    sourceHash:
      cartMigrationKeySchema,
  })
  .strict();

// ==========================================
// Migration Status Response
// ==========================================

export const cartMigrationStatusResponseSchema =
  z.discriminatedUnion(
    "committed",
    [
      z.object({
        committed:
          z.literal(false),

        committedRevision:
          z.null(),
      }),

      z.object({
        committed:
          z.literal(true),

        committedRevision:
          accountCartRevisionSchema.positive(),
      }),
    ],
  );

// ==========================================
// Migration Commit Request
// ==========================================

export const cartMigrationInputSchema =
  accountCartUpdateSchema.extend({
    migrationKey:
      cartMigrationKeySchema,

    sourceHash:
      cartMigrationKeySchema,
  });

// ==========================================
// Migration Commit Response
// ==========================================

export const cartMigrationResponseSchema =
  z.object({
    committed:
      z.literal(true),

    replayed:
      z.boolean(),

    committedRevision:
      accountCartRevisionSchema.positive(),

    cart:
      accountCartResponseSchema,
  });

  // ==========================================
// Authoritative Cart Identity
// ==========================================

export const cartMigrationIdentityInputSchema =
  z.object({
    cartToken: z
      .string()
      .min(1)
      .max(3500)
      .regex(/^[A-Za-z0-9._~-]+$/),
  })
  .strict();

export const cartMigrationIdentityResponseSchema =
  z.object({
    sourceHash: cartMigrationKeySchema,

    migrationKey: cartMigrationKeySchema,
  });

// ==========================================
// Inferred Types
// ==========================================

export type CartMigrationStatusInput =
  z.infer<
    typeof cartMigrationStatusInputSchema
  >;

export type CartMigrationStatusResponse =
  z.infer<
    typeof cartMigrationStatusResponseSchema
  >;

export type CartMigrationInput =
  z.infer<
    typeof cartMigrationInputSchema
  >;

export type CartMigrationResponse =
  z.infer<
    typeof cartMigrationResponseSchema
  >;

export type CartMigrationIdentity =
  z.infer<
    typeof cartMigrationIdentityResponseSchema
  >;
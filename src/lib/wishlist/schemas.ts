import { z } from "zod";

// ==========================================
// Wishlist Configuration
// ==========================================

export const MAX_WISHLIST_ITEMS = 100;

export const WISHLIST_STORAGE_VERSION = 1;

// ==========================================
// Wishlist Product Identifier
// ==========================================

export const wishlistProductIdSchema = z
  .number()
  .int()
  .positive()
  .max(Number.MAX_SAFE_INTEGER);

// ==========================================
// Safe Product Slug
// ==========================================

const wishlistSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((value) => {
    try {
      const decoded =
        decodeURIComponent(value);

      return (
        decoded !== "." &&
        decoded !== ".." &&
        !/[/\\?#\u0000-\u0020\u007F]/.test(
          decoded,
        )
      );
    } catch {
      return false;
    }
  }, "Invalid product slug");

// ==========================================
// Safe Product Image URL
// ==========================================

const wishlistImageUrlSchema = z
  .url()
  .max(2048)
  .refine((value) => {
    const url = new URL(value);

    return (
      (
        url.protocol === "https:" ||
        url.protocol === "http:"
      ) &&
      !url.username &&
      !url.password
    );
  }, "Invalid product image URL");

// ==========================================
// Wishlist Product Input
// ==========================================

export const wishlistProductInputSchema =
  z.object({
    id: wishlistProductIdSchema,

    slug: wishlistSlugSchema,

    name: z
      .string()
      .trim()
      .min(1)
      .max(500),

    type: z.enum([
      "simple",
      "variable",
      "grouped",
      "external",
    ]),

    image: z
      .object({
        src: wishlistImageUrlSchema,

        alt: z
          .string()
          .max(500),
      })
      .nullable()
      .default(null),

    sku: z
      .string()
      .max(200)
      .default(""),
  });

// ==========================================
// Saved Wishlist Item
// ==========================================

export const wishlistItemSchema =
  wishlistProductInputSchema.extend({
    addedAt: z.iso.datetime(),
  });

// ==========================================
// Persisted Wishlist Envelope
// ==========================================

export const wishlistStorageSchema =
  z.object({
    version: z.literal(
      WISHLIST_STORAGE_VERSION,
    ),

    items: z
      .array(z.unknown())
      .max(MAX_WISHLIST_ITEMS),
  });

// ==========================================
// Inferred Wishlist Types
// ==========================================

export type WishlistProductInput = z.input<
  typeof wishlistProductInputSchema
>;

export type WishlistProduct = z.output<
  typeof wishlistProductInputSchema
>;

export type WishlistItem = z.infer<
  typeof wishlistItemSchema
>;

export interface WishlistStorageData {
  version: typeof WISHLIST_STORAGE_VERSION;

  items: WishlistItem[];
}
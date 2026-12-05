import { z } from "zod";

import { decodeWooText } from "./text";

// ==========================================
// Reusable Text Schema
// ==========================================

const decodedTextSchema = z
  .string()
  .transform(decodeWooText);

// ==========================================
// Product Image Schema
// ==========================================

export const productImageSchema = z.object({
  id: z.number().int(),

  src: z.url(),

  thumbnail: z.string().optional(),

  srcset: z.string().optional(),

  sizes: z.string().optional(),

  name: decodedTextSchema.optional(),

  alt: decodedTextSchema.optional(),
});

// ==========================================
// Product Category Schema
// ==========================================

export const productCategorySchema = z.object({
  id: z.number().int(),

  name: decodedTextSchema,

  slug: z.string(),

  link: z.string().optional(),
});

// ==========================================
// Product Prices Schema
// ==========================================

export const productPricesSchema = z.object({
  price: z.string(),

  regular_price: z.string(),

  sale_price: z.string(),

  currency_code: z.string(),

  currency_symbol: decodedTextSchema,

  currency_minor_unit: z
    .number()
    .int()
    .nonnegative(),

  currency_decimal_separator:
    z.string().optional(),

  currency_thousand_separator:
    z.string().optional(),

  currency_prefix:
    decodedTextSchema.optional(),

  currency_suffix:
    decodedTextSchema.optional(),

  price_range: z
    .object({
      min_amount: z.string(),

      max_amount: z.string(),
    })
    .nullable()
    .optional(),
});

// ==========================================
// Product Attribute Term Schema
// ==========================================

export const productAttributeTermSchema =
  z.object({
    id: z.number().int(),

    name: decodedTextSchema,

    slug: z.string(),
  });

// ==========================================
// Product Attribute Schema
// ==========================================

export const productAttributeSchema = z.object({
  id: z.number().int(),

  name: decodedTextSchema,

  taxonomy: z.string().optional(),

  has_variations: z.boolean().optional(),

  terms: z.array(
    productAttributeTermSchema,
  ),
});

// ==========================================
// Product Add to Cart Schema
// ==========================================

export const productAddToCartSchema =
  z.object({
    text:
      decodedTextSchema.optional(),

    description:
      decodedTextSchema.optional(),

    url:
      z.string().optional(),

    minimum: z
      .number()
      .nonnegative()
      .optional(),

    maximum: z
      .number()
      .nonnegative()
      .optional(),

    multiple_of: z
      .number()
      .nonnegative()
      .optional(),
  });

// ==========================================
// Phase 9.4
// Variation Attribute Mapping
// ==========================================

export const productVariationAttributeSchema =
  z.object({
    name: decodedTextSchema,

    value: z
      .string()
      .nullable(),
  });

// ==========================================
// Parent Product Variation Reference
// ==========================================

export const productVariationReferenceSchema =
  z.object({
    id: z
      .number()
      .int()
      .positive(),

    attributes: z.array(
      productVariationAttributeSchema,
    ),
  });

// ==========================================
// Phase 9.5
// Product Dimensions Schema
// ==========================================

export const productDimensionsSchema =
  z.object({
    length: z
      .string()
      .optional(),

    width: z
      .string()
      .optional(),

    height: z
      .string()
      .optional(),
  });
  

// ==========================================
// WooCommerce Store Product Schema
// ==========================================

export const storeProductSchema = z.object({
  // Product Identity

  id: z.number().int(),

  name: decodedTextSchema,

  slug: z.string(),

  permalink: z.string(),

  type: z.string(),

  sku: z.string().optional(),

  // Product Content

  description: z.string().optional(),

  short_description:
    z.string().optional(),

  // Product Pricing

  on_sale: z.boolean(),

  prices: productPricesSchema,

  // Product Images

  images: z.array(
    productImageSchema,
  ),

  // Product Categories

  categories: z.array(
    productCategorySchema,
  ),

  // Product Attributes

  attributes: z
    .array(productAttributeSchema)
    .optional(),

  // Phase 9.4
  // Product Variation References

  variations: z
    .array(
      productVariationReferenceSchema,
    )
    .optional(),

  // Product Ratings

  average_rating:
    z.string().optional(),

  review_count: z
    .number()
    .int()
    .optional(),

  // Product Inventory

  is_in_stock: z.boolean(),

  is_purchasable:
    z.boolean().optional(),

  has_options:
    z.boolean().optional(),

  is_on_backorder:
    z.boolean().optional(),

  low_stock_remaining: z
    .number()
    .int()
    .nonnegative()
    .nullable()
    .optional(),

  sold_individually:
    z.boolean().optional(),

  // Product Quantity Configuration

  add_to_cart:
    productAddToCartSchema
      .nullable()
      .optional(),

  // ========================================
// Phase 9.5
// Additional Product Information
// ========================================

weight: z
  .string()
  .nullable()
  .optional(),

dimensions:
  productDimensionsSchema
    .nullable()
    .optional(),

formatted_weight: z
  .string()
  .nullable()
  .optional(),

formatted_dimensions: z
  .string()
  .nullable()
  .optional(),

is_password_protected:
  z.boolean().optional(),
});

// ==========================================
// Phase 9.4
// Individual Store API Variation Schema
// ==========================================

export const storeVariationSchema = z.object({
  id: z
    .number()
    .int()
    .positive(),

  parent: z
    .number()
    .int()
    .nonnegative()
    .optional(),

  name: decodedTextSchema.optional(),

  type: z.literal("variation"),

  sku: z.string().optional(),

  on_sale: z.boolean(),

  prices: productPricesSchema,

  images: z
    .array(productImageSchema)
    .default([]),

  is_in_stock: z.boolean(),

  is_purchasable:
    z.boolean().optional(),

  is_on_backorder:
    z.boolean().optional(),

  low_stock_remaining: z
    .number()
    .int()
    .nonnegative()
    .nullable()
    .optional(),

  sold_individually:
    z.boolean().optional(),

  add_to_cart:
    productAddToCartSchema
      .nullable()
      .optional(),
});

// ==========================================
// WooCommerce Store Category Schema
// ==========================================

export const storeCategorySchema = z.object({
  id: z.number().int(),

  name: decodedTextSchema,

  slug: z.string(),

  description:
    z.string().optional(),

  parent: z
    .number()
    .int()
    .optional(),

  count: z.number().int(),

  image: productImageSchema
    .nullable()
    .optional(),

  permalink: z.string().optional(),
});

// ==========================================
// Collection Schemas
// ==========================================

export const storeProductsSchema =
  z.array(storeProductSchema);

export const storeCategoriesSchema =
  z.array(storeCategorySchema);

export const storeVariationsSchema =
  z.array(storeVariationSchema);

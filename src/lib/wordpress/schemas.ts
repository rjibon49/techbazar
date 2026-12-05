import { z } from "zod";

// ==========================================
// Common Schemas
// ==========================================

const colorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/);

const positiveIdSchema = z
  .number()
  .int()
  .positive();

const nonNegativeIdSchema = z
  .number()
  .int()
  .nonnegative();

const httpsUrlSchema = z.url().refine(
  (value) => {
    try {
      const url = new URL(value);

      return (
        url.protocol === "https:" &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  },
  "Only HTTPS URLs are allowed",
);

const optionalHttpsUrlSchema = z.union([
  httpsUrlSchema,
  z.literal(""),
]);

export const safeLinkSchema = z
  .string()
  .refine((value) => {
    if (value === "") {
      return true;
    }

    if (
      /[\u0000-\u0020\u007f\\]/.test(value)
    ) {
      return false;
    }

    if (value.startsWith("//")) {
      return false;
    }

    if (
      value.startsWith("/") ||
      value.startsWith("#")
    ) {
      return true;
    }

    try {
      const url = new URL(value);

      return (
        [
          "https:",
          "http:",
          "mailto:",
          "tel:",
        ].includes(url.protocol) &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  }, "Unsafe URL");

// ==========================================
// Health Schema
// ==========================================

export const connectorHealthSchema = z.object({
  status: z.literal("ok"),

  service: z.literal(
    "techbazar-headless-connector",
  ),
});

// ==========================================
// Branding Schema
// ==========================================

export const brandingSchema = z.object({
  site_name: z.string(),

  tagline: z.string(),

  logo: optionalHttpsUrlSchema,

  favicon: optionalHttpsUrlSchema,

  primary_color: colorSchema,

  secondary_color: colorSchema,
});

// ==========================================
// Contact Schema
// ==========================================

export const contactSchema = z.object({
  email: z.string(),

  phone: z.string(),

  whatsapp: z.string(),

  address: z.string(),

  business_hours: z.string(),
});

// ==========================================
// Social Media Schema
// ==========================================

export const socialSchema = z.object({
  facebook: optionalHttpsUrlSchema,

  instagram: optionalHttpsUrlSchema,

  youtube: optionalHttpsUrlSchema,

  linkedin: optionalHttpsUrlSchema,
});

// ==========================================
// Announcement Schema
// ==========================================

export const announcementSchema = z.object({
  enabled: z.boolean(),

  text: z.string(),

  link: safeLinkSchema,
});

// ==========================================
// General Settings Schema
// ==========================================

export const settingsSchema = z.object({
  branding: brandingSchema,

  contact: contactSchema,

  social: socialSchema,

  announcement: announcementSchema,
});

// ==========================================
// Navigation Menu Schema
// ==========================================

export const menuLocationSchema = z.enum([
  "primary",
  "categories",
  "topbar",
  "mobile",
  "footer_company",
  "footer_support",
  "footer_categories",
]);

export interface MenuItem {
  id: number;
  parent_id: number;
  label: string;
  url: string;
  target: "_self" | "_blank";
  external: boolean;
  type: string;
  object: string;
  object_id: number;
  description: string;
  classes: string[];
  order: number;
  children: MenuItem[];
}

export const menuItemSchema: z.ZodType<MenuItem> =
  z.lazy(() =>
    z.object({
      id: positiveIdSchema,

      parent_id: nonNegativeIdSchema,

      label: z.string(),

      url: safeLinkSchema,

      target: z.enum([
        "_self",
        "_blank",
      ]),

      external: z.boolean(),

      type: z.string(),

      object: z.string(),

      object_id: nonNegativeIdSchema,

      description: z.string(),

      classes: z.array(z.string()),

      order: z.number().int(),

      children: z.array(menuItemSchema),
    }),
  );

export const menusSchema = z.object({
  primary: z.array(menuItemSchema),

  categories: z.array(menuItemSchema),

  topbar: z.array(menuItemSchema),

  mobile: z.array(menuItemSchema),

  footer_company: z.array(menuItemSchema),

  footer_support: z.array(menuItemSchema),

  footer_categories: z.array(menuItemSchema),
});

// ==========================================
// Banner Schemas
// ==========================================

export const bannerPositionSchema = z.enum([
  "hero",

  "promo_left",

  "promo_center",

  "promo_right",

  "homepage_mid",

  "homepage_bottom",

  "shop_top",

  "category_top",

  "sidebar",
]);

export const bannerImageSchema = z.object({
  id: positiveIdSchema,

  url: httpsUrlSchema,

  width: z.number().int().nonnegative(),

  height: z.number().int().nonnegative(),

  alt: z.string(),
});

export const bannerSchema = z.object({
  id: positiveIdSchema,

  position: bannerPositionSchema,

  heading: z.string(),

  subtitle: z.string(),

  button_text: z.string(),

  link: safeLinkSchema,

  target: z.enum([
    "_self",
    "_blank",
  ]),

  sort_order: z
    .number()
    .int()
    .nonnegative(),

  category_id: nonNegativeIdSchema,

  desktop_image: bannerImageSchema,

  mobile_image: bannerImageSchema,
});

export const bannersSchema = z.object({
  count: z.number().int().nonnegative(),

  items: z.array(bannerSchema),
});

// ==========================================
// Homepage Section Schemas
// ==========================================

export const homepageSectionTypeSchema =
  z.enum([
    "hero",

    "latest_products",

    "featured_products",

    "best_selling",

    "top_rated",

    "sale_products",

    "category_products",

    "selected_products",

    "categories",

    "brands",

    "banners",
  ]);

export const homepageQuerySchema = z.object({
  per_page: z
    .number()
    .int()
    .min(1)
    .max(48),

  page: z.number().int().positive(),

  order: z.enum([
    "asc",
    "desc",
  ]),

  orderby: z.enum([
    "date",
    "id",
    "title",
    "price",
    "popularity",
    "rating",
    "menu_order",
    "include",
  ]),

  catalog_visibility: z
    .enum([
      "any",
      "visible",
      "catalog",
      "search",
      "hidden",
    ])
    .optional(),

  featured: z.boolean().optional(),

  on_sale: z.boolean().optional(),

  category: positiveIdSchema.optional(),

  include: z
    .string()
    .regex(/^\d+(,\d+)*$/)
    .optional(),
});

export const homepageSectionSchema = z.object({
  id: positiveIdSchema,

  type: homepageSectionTypeSchema,

  heading: z.string(),

  subtitle: z.string(),

  layout: z.enum([
    "grid",
    "carousel",
  ]),

  sort_order: z
    .number()
    .int()
    .nonnegative(),

  item_limit: z
    .number()
    .int()
    .min(1)
    .max(48),

  columns: z.object({
    desktop: z.number().int().min(1).max(8),

    tablet: z.number().int().min(1).max(6),

    mobile: z.number().int().min(1).max(4),
  }),

  category_id: nonNegativeIdSchema,

  category_ids: z
    .array(positiveIdSchema)
    .max(100),

  product_ids: z
    .array(positiveIdSchema)
    .max(100),

  banner_position: bannerPositionSchema,

  view_all: z.object({
    enabled: z.boolean(),

    text: z.string(),

    url: safeLinkSchema,
  }),

  query: homepageQuerySchema.nullable(),
});

export const homepageSchema = z.object({
  schema_version: z.literal(1),

  count: z.number().int().nonnegative(),

  sections: z.array(homepageSectionSchema),
});

// ==========================================
// Footer Schemas
// ==========================================

export const trustBadgeIconSchema = z.enum([
  "truck",

  "shield-check",

  "badge-check",

  "headphones",

  "package",

  "refresh-cw",

  "credit-card",

  "clock",

  "check-circle",

  "gift",
]);

export const trustBadgeSchema = z.object({
  icon: trustBadgeIconSchema,

  title: z.string(),

  description: z.string(),
});

export const footerColumnSchema = z.object({
  location: z.enum([
    "footer_company",

    "footer_support",

    "footer_categories",
  ]),

  heading: z.string(),

  items: z.array(menuItemSchema),
});

export const footerSchema = z.object({
  schema_version: z.literal(1),

  enabled: z.boolean(),

  branding: z.object({
    site_name: z.string(),

    logo: optionalHttpsUrlSchema,

    description: z.string(),
  }),

  appearance: z.object({
    background_color: colorSchema,

    text_color: colorSchema,

    heading_color: colorSchema,
  }),

  columns: z.array(footerColumnSchema),

  contact: contactSchema.extend({
    enabled: z.boolean(),
  }),

  social: socialSchema.extend({
    enabled: z.boolean(),
  }),

  newsletter: z.object({
    enabled: z.boolean(),

    heading: z.string(),

    description: z.string(),

    button_text: z.string(),

    placeholder: z.string(),
  }),

  trust_badges: z.array(
    trustBadgeSchema,
  ),

  payment_methods: z.object({
    enabled: z.boolean(),

    image: optionalHttpsUrlSchema,
  }),

  copyright: z.string(),
});
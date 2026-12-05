import type { z } from "zod";

import type {
  connectorHealthSchema,
  brandingSchema,
  contactSchema,
  socialSchema,
  announcementSchema,
  settingsSchema,
  menuLocationSchema,
  menuItemSchema,
  menusSchema,
  bannerPositionSchema,
  bannerImageSchema,
  bannerSchema,
  bannersSchema,
  homepageSectionTypeSchema,
  homepageQuerySchema,
  homepageSectionSchema,
  homepageSchema,
  trustBadgeSchema,
  footerColumnSchema,
  footerSchema,
} from "@/lib/wordpress/schemas";

// ==========================================
// Connector Types
// ==========================================

export type ConnectorHealth = z.infer<
  typeof connectorHealthSchema
>;

// ==========================================
// General Settings Types
// ==========================================

export type SiteBranding = z.infer<
  typeof brandingSchema
>;

export type SiteContact = z.infer<
  typeof contactSchema
>;

export type SiteSocial = z.infer<
  typeof socialSchema
>;

export type SiteAnnouncement = z.infer<
  typeof announcementSchema
>;

export type SiteSettings = z.infer<
  typeof settingsSchema
>;

// ==========================================
// Navigation Types
// ==========================================

export type MenuLocation = z.infer<
  typeof menuLocationSchema
>;

export type NavigationItem = z.infer<
  typeof menuItemSchema
>;

export type NavigationMenus = z.infer<
  typeof menusSchema
>;

// ==========================================
// Banner Types
// ==========================================

export type BannerPosition = z.infer<
  typeof bannerPositionSchema
>;

export type BannerImage = z.infer<
  typeof bannerImageSchema
>;

export type SiteBanner = z.infer<
  typeof bannerSchema
>;

export type BannerResponse = z.infer<
  typeof bannersSchema
>;

// ==========================================
// Homepage Types
// ==========================================

export type HomepageSectionType = z.infer<
  typeof homepageSectionTypeSchema
>;

export type HomepageProductQuery = z.infer<
  typeof homepageQuerySchema
>;

export type HomepageSection = z.infer<
  typeof homepageSectionSchema
>;

export type HomepageResponse = z.infer<
  typeof homepageSchema
>;

// ==========================================
// Footer Types
// ==========================================

export type TrustBadge = z.infer<
  typeof trustBadgeSchema
>;

export type FooterColumn = z.infer<
  typeof footerColumnSchema
>;

export type SiteFooter = z.infer<
  typeof footerSchema
>;
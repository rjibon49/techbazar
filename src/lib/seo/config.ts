import "server-only";

const DEFAULT_SITE_URL =
  "https://techbazar.com.bd";

function resolveSiteUrl(): string {
  const configured =
    process.env.SITE_URL ??
    DEFAULT_SITE_URL;

  const url = new URL(configured);

  if (
    url.protocol !== "https:" &&
    url.protocol !== "http:"
  ) {
    throw new Error(
      "Invalid SITE_URL protocol",
    );
  }

  if (url.username || url.password) {
    throw new Error(
      "SITE_URL must not contain credentials",
    );
  }

  return url.origin;
}

export const SEO_CONFIG = {
  siteName: "TechBazar",

  siteUrl: resolveSiteUrl(),

  locale: "en_BD",

  defaultTitle: "TechBazar",

  defaultDescription:
    "Shop electronics, industrial equipment, development boards, robotics, sensors, tools and accessories at TechBazar.",
} as const;

// ==========================================
// Absolute Storefront URL
// ==========================================

export function absoluteSiteUrl(
  path: string,
): string {
  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("\\")
  ) {
    throw new Error(
      "Invalid storefront URL path",
    );
  }

  const url = new URL(
    path,
    SEO_CONFIG.siteUrl,
  );

  if (
    url.origin !== SEO_CONFIG.siteUrl
  ) {
    throw new Error(
      "Invalid storefront URL origin",
    );
  }

  return url.toString();
}
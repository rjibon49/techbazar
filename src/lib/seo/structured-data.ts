import "server-only";

import {
  absoluteSiteUrl,
} from "./config";

// ==========================================
// Breadcrumb Item
// ==========================================

export interface SeoBreadcrumbItem {
  name: string;

  href: string;
}

// ==========================================
// Breadcrumb Structured Data
// ==========================================

export function buildBreadcrumbJsonLd(
  items: SeoBreadcrumbItem[],
) {
  return {
    "@context":
      "https://schema.org",

    "@type":
      "BreadcrumbList",

    itemListElement:
      items.map(
        (item, index) => ({
          "@type":
            "ListItem",

          position:
            index + 1,

          name:
            item.name,

          item:
            absoluteSiteUrl(
              item.href,
            ),
        }),
      ),
  };
}

// ==========================================
// Safe JSON-LD Serialization
// ==========================================

export function serializeJsonLd(
  data: unknown,
): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}
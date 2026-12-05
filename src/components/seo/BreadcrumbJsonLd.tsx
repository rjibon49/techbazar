import "server-only";

import {
  buildBreadcrumbJsonLd,
  serializeJsonLd,
} from "@/lib/seo/structured-data";

import type {
  SeoBreadcrumbItem,
} from "@/lib/seo/structured-data";

interface BreadcrumbJsonLdProps {
  items: SeoBreadcrumbItem[];
}

export default function BreadcrumbJsonLd({
  items,
}: BreadcrumbJsonLdProps) {
  if (items.length < 2) {
    return null;
  }

  const data =
    buildBreadcrumbJsonLd(
      items,
    );

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html:
          serializeJsonLd(data),
      }}
    />
  );
}
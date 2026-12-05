import "server-only";

import {
  buildProductJsonLd,
} from "@/lib/seo/product-structured-data";

import {
  serializeJsonLd,
} from "@/lib/seo/structured-data";

import type {
  ProductDetails,
} from "@/lib/product-details/types";

// ==========================================
// Product JSON-LD Props
// ==========================================

interface ProductJsonLdProps {
  details: ProductDetails;
}

// ==========================================
// Product Structured Data
// ==========================================

export default function ProductJsonLd({
  details,
}: ProductJsonLdProps) {
  const data =
    buildProductJsonLd(details);

  if (!data) {
    return null;
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(data),
      }}
    />
  );
}
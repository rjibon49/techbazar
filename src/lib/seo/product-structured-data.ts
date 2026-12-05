import "server-only";

import {
  absoluteSiteUrl,
} from "./config";

import {
  getProductPricing,
} from "@/lib/product-details/pricing";

import {
  getProductInventory,
} from "@/lib/product-details/inventory";

import type {
  ProductDetails,
  ProductPricing,
  ProductInventory,
} from "@/lib/product-details/types";

// ==========================================
// Schema.org Availability
// ==========================================

type SchemaAvailability =
  | "https://schema.org/InStock"
  | "https://schema.org/OutOfStock"
  | "https://schema.org/BackOrder";

// ==========================================
// Product Offer Structured Data
// ==========================================

interface ProductOfferJsonLd {
  "@type": "Offer";

  url: string;

  priceCurrency: string;

  price: string;

  availability?: SchemaAvailability;
}

interface AggregateOfferJsonLd {
  "@type": "AggregateOffer";

  url: string;

  priceCurrency: string;

  lowPrice: string;

  highPrice: string;
}

// ==========================================
// Aggregate Rating Structured Data
// ==========================================

interface AggregateRatingJsonLd {
  "@type": "AggregateRating";

  ratingValue: number;

  reviewCount: number;

  bestRating: number;

  worstRating: number;
}

// ==========================================
// Product Structured Data Model
// ==========================================

interface ProductJsonLdData {
  "@context": "https://schema.org";

  "@type": "Product";

  "@id": string;

  name: string;

  url: string;

  description?: string;

  image?: string[];

  sku?: string;

  offers?:
    | ProductOfferJsonLd
    | AggregateOfferJsonLd;

  aggregateRating?: AggregateRatingJsonLd;
}

// ==========================================
// Convert Minor Units to Decimal Price
// ==========================================

function toSchemaPrice(
  amount: number,
  minorUnit: number,
): string | null {
  if (
    !Number.isSafeInteger(amount) ||
    amount < 0 ||
    !Number.isSafeInteger(minorUnit) ||
    minorUnit < 0 ||
    minorUnit > 6
  ) {
    return null;
  }

  if (minorUnit === 0) {
    return String(amount);
  }

  const digits = String(amount).padStart(
    minorUnit + 1,
    "0",
  );

  const whole = digits.slice(
    0,
    -minorUnit,
  );

  const fraction = digits.slice(
    -minorUnit,
  );

  return `${whole}.${fraction}`;
}

// ==========================================
// Validate Currency Code
// ==========================================

function isSupportedCurrency(
  currency: string,
): boolean {
  return /^[A-Z]{3}$/.test(currency) &&
    Intl.supportedValuesOf("currency").includes(
      currency,
    );
}

// ==========================================
// Product Availability
// ==========================================

function getSchemaAvailability(
  inventory: ProductInventory,
): SchemaAvailability | undefined {
  switch (inventory.status) {
    case "in_stock":
    case "low_stock":
      return "https://schema.org/InStock";

    case "out_of_stock":
      return "https://schema.org/OutOfStock";

    case "backorder":
      return "https://schema.org/BackOrder";

    default:
      return undefined;
  }
}

// ==========================================
// Build Product Offer
// ==========================================

function buildProductOffer(
  details: ProductDetails,
  pricing: ProductPricing,
  inventory: ProductInventory,
  url: string,
):
  | ProductOfferJsonLd
  | AggregateOfferJsonLd
  | undefined {
  const currency = pricing.currency;

  if (
    !currency ||
    !isSupportedCurrency(currency.code)
  ) {
    return undefined;
  }

  // Do not invent offers for unsupported
  // product types.

  if (
    details.type !== "simple" &&
    details.type !== "variable"
  ) {
    return undefined;
  }

  // ========================================
  // Variable Product Price Range
  // ========================================

  if (details.type === "variable") {
    const minimum = pricing.minimumMinor;

    const maximum = pricing.maximumMinor;

    if (
      minimum === null ||
      maximum === null ||
      maximum < minimum
    ) {
      return undefined;
    }

    const lowPrice = toSchemaPrice(
      minimum,
      currency.minorUnit,
    );

    const highPrice = toSchemaPrice(
      maximum,
      currency.minorUnit,
    );

    if (
      lowPrice === null ||
      highPrice === null
    ) {
      return undefined;
    }

    return {
      "@type": "AggregateOffer",

      url,

      priceCurrency: currency.code,

      lowPrice,

      highPrice,
    };
  }

  // ========================================
  // Simple Product Offer
  // ========================================

  if (
    pricing.currentMinor === null ||
    pricing.hasPriceRange
  ) {
    return undefined;
  }

  const availability =
    getSchemaAvailability(inventory);

  if (!availability) {
    return undefined;
  }

  const price = toSchemaPrice(
    pricing.currentMinor,
    currency.minorUnit,
  );

  if (price === null) {
    return undefined;
  }

  return {
    "@type": "Offer",

    url,

    priceCurrency: currency.code,

    price,

    availability,
  };
}

// ==========================================
// Build Aggregate Rating
// ==========================================

function buildAggregateRating(
  details: ProductDetails,
): AggregateRatingJsonLd | undefined {
  const product = details.product;

  const rawRating = product.average_rating;

  const count = product.review_count;

  if (
    typeof rawRating !== "string" ||
    rawRating.trim() === "" ||
    typeof count !== "number" ||
    !Number.isSafeInteger(count) ||
    count <= 0
  ) {
    return undefined;
  }

  const rating = Number(rawRating);

  if (
    !Number.isFinite(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return undefined;
  }

  return {
    "@type": "AggregateRating",

    ratingValue: rating,

    reviewCount: count,

    bestRating: 5,

    worstRating: 1,
  };
}

// ==========================================
// Build Product JSON-LD
// ==========================================

export function buildProductJsonLd(
  details: ProductDetails,
): ProductJsonLdData | null {
  if (
    details.product.is_password_protected === true ||
    !details.name.trim()
  ) {
    return null;
  }

  const canonical =
    absoluteSiteUrl(details.href);

  const pricing =
    getProductPricing(details.product);

  const inventory =
    getProductInventory(details.product);

  const offer = buildProductOffer(
    details,
    pricing,
    inventory,
    canonical,
  );

  const aggregateRating =
    buildAggregateRating(details);

  const description =
    details.shortDescription ||
    details.description;

  const images = Array.from(
    new Set(
      details.images.map(
        (image) => image.src,
      ),
    ),
  );

  return {
    "@context": "https://schema.org",

    "@type": "Product",

    "@id": `${canonical}#product`,

    name: details.name,

    url: canonical,

    ...(description
      ? {
          description,
        }
      : {}),

    ...(images.length > 0
      ? {
          image: images,
        }
      : {}),

    ...(details.sku.trim()
      ? {
          sku: details.sku,
        }
      : {}),

    ...(offer
      ? {
          offers: offer,
        }
      : {}),

    ...(aggregateRating
      ? {
          aggregateRating,
        }
      : {}),
  };
}
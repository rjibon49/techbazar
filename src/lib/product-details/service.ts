import "server-only";

import { cache } from "react";

import { decode } from "he";

import {
  getProducts,
} from "@/lib/woocommerce/products";

import {
  getSafeProductImage,
} from "@/lib/product/images";

import {
  buildProductPath,
  normalizeProductSlug,
} from "./paths";

import type {
  WooProduct,
} from "@/types/woocommerce";

import type {
  ProductDetails,
  ProductDetailsImage,
  ProductDetailsResult,
} from "./types";

// ==========================================
// Normalize Product Text
// ==========================================

function normalizeProductText(
  value?: string | null,

  maxLength = 20000,
): string {
  const raw = value ?? "";

  const plainText = raw
    .replace(
      /<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,
      " ",
    )
    .replace(/<[^>]*>/g, " ");

  return decode(plainText)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

// ==========================================
// Normalize Product Images
// ==========================================

function normalizeProductImages(
  product: WooProduct,

  productName: string,
): ProductDetailsImage[] {
  const images:
    ProductDetailsImage[] = [];

  const seenUrls =
    new Set<string>();

  for (
    const image of product.images ?? []
  ) {
    const src =
      getSafeProductImage(image.src);

    if (
      !src ||
      seenUrls.has(src)
    ) {
      continue;
    }

    seenUrls.add(src);

    images.push({
      id: image.id,

      src,

      alt:
        normalizeProductText(
          image.alt,
          300,
        ) || productName,
    });

    if (images.length >= 50) {
      break;
    }
  }

  return images;
}

// ==========================================
// Format Basic Product Price
// ==========================================

function formatProductPrice(
  product: WooProduct,
): string | null {
  const prices =
    product.prices;

  if (!prices) {
    return null;
  }

  const minorUnit =
    prices.currency_minor_unit;

  if (
    !Number.isSafeInteger(minorUnit) ||
    minorUnit < 0 ||
    minorUnit > 6
  ) {
    return null;
  }

  function formatAmount(
    value: string | null | undefined,
  ): string | null {
    if (
      typeof value !== "string" ||
      !/^\d+$/.test(value)
    ) {
      return null;
    }

    const amount =
      Number(value);

    if (
      !Number.isSafeInteger(amount) ||
      amount < 0
    ) {
      return null;
    }

    const majorAmount =
      amount / 10 ** minorUnit;

    try {
      return new Intl.NumberFormat(
        "en-BD",

        {
          style: "currency",

          currency:
            prices.currency_code,

          minimumFractionDigits:
            minorUnit,

          maximumFractionDigits:
            minorUnit,
        },
      ).format(majorAmount);
    } catch {
      return (
        prices.currency_prefix +
        majorAmount.toFixed(minorUnit) +
        prices.currency_suffix
      );
    }
  }

  // Basic variable product price range.

  const range =
    prices.price_range;

  if (range) {
    const minimum =
      formatAmount(range.min_amount);

    const maximum =
      formatAmount(range.max_amount);

    if (minimum && maximum) {
      return minimum === maximum
        ? minimum
        : `${minimum} – ${maximum}`;
    }
  }

  return formatAmount(
    prices.price,
  );
}

// ==========================================
// Normalize Product Details
// ==========================================

function normalizeProductDetails(
  product: WooProduct,
): ProductDetails | null {
  if (
    !Number.isSafeInteger(product.id) ||
    product.id <= 0
  ) {
    return null;
  }

  const slug =
    normalizeProductSlug(
      product.slug,
    );

  const name =
    normalizeProductText(
      product.name,
      500,
    );

  if (!slug || !name) {
    return null;
  }

  const href =
    buildProductPath(product.slug);

  if (!href) {
    return null;
  }

  return {
    id: product.id,

    name,

    slug,

    href,

    type: product.type,

    sku:
      normalizeProductText(
        product.sku,
        200,
      ),

    shortDescription:
      normalizeProductText(
        product.short_description,
        1500,
      ),

    description:
      normalizeProductText(
        product.description,
      ),

    images:
      normalizeProductImages(
        product,

        name,
      ),

    isInStock:
      product.is_in_stock === true,

    isOnSale:
      product.on_sale === true,

    isPurchasable:
      product.is_purchasable === true,

    priceLabel:
      formatProductPrice(product),

    product,
  };
}

// ==========================================
// Request-Memoized Product Retrieval
// ==========================================

const retrieveProductDetails = cache(
  async (
    slug: string,
  ): Promise<ProductDetailsResult> => {
    try {
      const response =
        await getProducts({
          slug,

          page: 1,

          perPage: 1,

          catalogVisibility:
            "visible",
        });

      // Match the actual returned slug.

      const product =
        response.items.find(
          (item) =>
            normalizeProductSlug(
              item.slug,
            ) === slug,
        );

      if (!product) {
        return {
          status: "not_found",
        };
      }

      const details =
        normalizeProductDetails(
          product,
        );

      if (!details) {
        return {
          status: "unavailable",
        };
      }

      return {
        status: "ready",

        details,
      };
    } catch {
      return {
        status: "unavailable",
      };
    }
  },
);

// ==========================================
// Public Product Details Service
// ==========================================

export async function getProductDetails(
  value: string,
): Promise<ProductDetailsResult> {
  const slug =
    normalizeProductSlug(value);

  if (!slug) {
    return {
      status: "not_found",
    };
  }

  return retrieveProductDetails(slug);
}
import "server-only";

import { cache } from "react";

import {
  getProductVariations,
} from "@/lib/woocommerce/variations";

import {
  getSafeProductImage,
} from "@/lib/product/images";

import {
  getProductPricing,
} from "./pricing";

import {
  getProductInventory,
} from "./inventory";

import {
  getProductQuantityLimits,
} from "./quantity";

import {
  normalizeVariationValue,
} from "./variation-selection";

import type {
  WooProduct,
  WooProductVariation,
  WooProductVariationReference,
} from "@/types/woocommerce";

import type {
  ProductVariation,
  VariationAttributeGroup,
  VariableProductResult,
} from "./variation-types";

import type {
  ProductDetailsImage,
} from "./types";

// ==========================================
// Normalize Attribute Identity
// ==========================================

function normalizeAttributeName(
  value: string,
): string {
  return value
    .normalize("NFC")
    .trim()
    .toLowerCase();
}

// ==========================================
// Retrieve Parent Attribute Groups
// ==========================================

function buildAttributeGroups(
  product: WooProduct,
): VariationAttributeGroup[] {
  const groups:
    VariationAttributeGroup[] = [];

  const seen =
    new Set<string>();

  for (
    const attribute of
      product.attributes ?? []
  ) {
    if (
      attribute.has_variations !== true
    ) {
      continue;
    }

    const name =
      attribute.name.trim();

    const key =
      normalizeAttributeName(
        attribute.taxonomy ||
        name,
      );

    if (
      !name ||
      !key
    ) {
      continue;
    }

    if (seen.has(key)) {
      throw new Error(
        "Duplicate variation attribute group",
      );
    }

    const optionMap =
      new Map<
        string,
        {
          value: string;
          label: string;
        }
      >();

    for (
      const term of attribute.terms
    ) {
      const value =
        normalizeVariationValue(
          term.slug ||
          term.name,
        );

      const label =
        term.name.trim();

      if (value && label) {
        optionMap.set(
          value,
          {
            value,
            label,
          },
        );
      }
    }

    const options =
      Array.from(
        optionMap.values(),
      );

    if (!options.length) {
      continue;
    }

    seen.add(key);

    groups.push({
      key,

      name,

      options,
    });
  }

  return groups;
}

// ==========================================
// Match Variation Attribute Value
// ==========================================

function resolveAttributeValue(
  group: VariationAttributeGroup,

  rawValue: string,
): string | undefined {
  const normalized =
    normalizeVariationValue(
      rawValue,
    );

  // First match the canonical option slug.

  const slugMatch =
    group.options.find(
      (option) =>
        option.value === normalized,
    );

  if (slugMatch) {
    return slugMatch.value;
  }

  // Custom WooCommerce attributes may
  // return the original display value.

  const labelMatches =
    group.options.filter(
      (option) =>
        normalizeVariationValue(
          option.label,
        ) === normalized,
    );

  return labelMatches.length === 1
    ? labelMatches[0].value
    : undefined;
}

// ==========================================
// Normalize Variation Attribute Mapping
// ==========================================

function buildVariationAttributes(
  reference: WooProductVariationReference,

  groups: VariationAttributeGroup[],
): Record<string, string | null> | null {
  const attributes:
    Record<string, string | null> =
      Object.create(null);

  for (const group of groups) {
    const matches =
      reference.attributes.filter(
        (attribute) => {
          const name =
            normalizeAttributeName(
              attribute.name,
            );

          return (
            name ===
              normalizeAttributeName(
                group.name,
              ) ||
            name === group.key
          );
        },
      );

    // Missing or duplicate mapping
    // must not become a wildcard.

    if (matches.length !== 1) {
      return null;
    }

    const rawValue =
      matches[0].value;

    if (
      rawValue === null ||
      rawValue === ""
    ) {
      attributes[group.key] =
        null;

      continue;
    }

    const value =
      resolveAttributeValue(
        group,

        rawValue,
      );

    if (value === undefined) {
      return null;
    }

    attributes[group.key] =
      value;
  }

  return attributes;
}

// ==========================================
// Normalize Variation Images
// ==========================================

function buildVariationImages(
  variation: WooProductVariation,

  productName: string,
): ProductDetailsImage[] {
  const images:
    ProductDetailsImage[] = [];

  const seen =
    new Set<string>();

  for (
    const image of variation.images
  ) {
    const src =
      getSafeProductImage(
        image.src,
      );

    if (
      !src ||
      seen.has(src)
    ) {
      continue;
    }

    seen.add(src);

    images.push({
      id: image.id,

      src,

      alt:
        image.alt?.trim() ||
        productName,
    });

    if (images.length >= 50) {
      break;
    }
  }

  return images;
}

// ==========================================
// Adapt Variation for Shared Product Models
// ==========================================

function createVariationProduct(
  parent: WooProduct,

  variation: WooProductVariation,
): WooProduct {
  return {
    ...parent,

    id:
      variation.id,

    name:
      variation.name ||
      parent.name,

    type:
      "variation",

    sku:
      variation.sku ??
      parent.sku,

    prices:
      variation.prices,

    on_sale:
      variation.on_sale,

    images:
      variation.images,

    is_in_stock:
      variation.is_in_stock,

    is_purchasable:
      variation.is_purchasable,

    is_on_backorder:
      variation.is_on_backorder,

    low_stock_remaining:
      variation.low_stock_remaining,

    sold_individually:
      variation.sold_individually ??
      parent.sold_individually,

    has_options:
      false,

    add_to_cart:
      variation.add_to_cart,

    variations:
      [],
  };
}

// ==========================================
// Retrieve Normalized Variable Product Data
// ==========================================

const retrieveVariableProductData = cache(
  async (
    product: WooProduct,
  ): Promise<VariableProductResult> => {
    try {
      if (
        product.type !== "variable"
      ) {
        return {
          status: "empty",
        };
      }

      const groups =
        buildAttributeGroups(
          product,
        );

      const references =
        product.variations ?? [];

      if (
        !groups.length ||
        !references.length
      ) {
        return {
          status: "empty",
        };
      }

      // Prevent oversized variation
      // payloads reaching the browser.

      if (
        references.length > 500
      ) {
        return {
          status: "unavailable",
        };
      }

      const rawVariations =
        await getProductVariations(
          product.id,
        );

      const referenceMap =
        new Map(
          references.map(
            (reference) => [
              reference.id,
              reference,
            ],
          ),
        );

      const variations:
        ProductVariation[] = [];

      for (
        const rawVariation of
          rawVariations
      ) {
        const reference =
          referenceMap.get(
            rawVariation.id,
          );

        // The variation must belong to
        // the parent's known references.

        if (!reference) {
          continue;
        }

        const attributes =
          buildVariationAttributes(
            reference,

            groups,
          );

        if (!attributes) {
          return {
            status: "unavailable",
          };
        }

        const adapted =
          createVariationProduct(
            product,

            rawVariation,
          );

        variations.push({
          id:
            rawVariation.id,

          parentId:
            product.id,

          sku:
            adapted.sku?.trim() ||
            "",

          attributes:
            { ...attributes },

          pricing:
            getProductPricing(
              adapted,
            ),

          inventory:
            getProductInventory(
              adapted,
            ),

          quantityLimits:
            getProductQuantityLimits(
              adapted,
            ),

          images:
            buildVariationImages(
              rawVariation,

              product.name,
            ),
        });
      }

      if (!variations.length) {
        return {
          status: "empty",
        };
      }

      return {
        status: "ready",

        data: {
          parentId:
            product.id,

          groups,

          variations,
        },
      };
    } catch {
      return {
        status: "unavailable",
      };
    }
  },
);

// ==========================================
// Public Server-Side Variation Service
// ==========================================

export function getVariableProductData(
  product: WooProduct,
): Promise<VariableProductResult> {
  return retrieveVariableProductData(
    product,
  );
}
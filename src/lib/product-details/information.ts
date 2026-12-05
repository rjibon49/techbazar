import "server-only";

import { cache } from "react";

import { decode } from "he";

import {
  sanitizeProductHtml,
} from "./sanitize-html";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import type {
  ProductDetails,
} from "./types";

import type {
  ProductInformationData,

  ProductInformationRow,

  ProductInformationCategory,
} from "./information-types";

// ==========================================
// Normalize Information Text
// ==========================================

function normalizeText(
  value?: string | null,
  maxLength = 2000,
): string {
  if (typeof value !== "string") {
    return "";
  }

  return decode(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

// ==========================================
// Product Type Label
// ==========================================

function getProductTypeLabel(
  type: string,
): string {
  switch (type) {
    case "simple":
      return "Simple Product";

    case "variable":
      return "Variable Product";

    case "grouped":
      return "Grouped Product";

    case "external":
      return "External Product";

    default:
      return normalizeText(
        type,
        100,
      ) || "Product";
  }
}

// ==========================================
// Build Technical Specifications
// ==========================================

function buildSpecifications(
  details: ProductDetails,
): ProductInformationRow[] {
  const attributes =
    details.product.attributes ?? [];

  const rows:
    ProductInformationRow[] = [];

  const seen =
    new Set<string>();

  for (const attribute of attributes) {
    const label =
      normalizeText(
        attribute.name,
        200,
      );

    if (!label) {
      continue;
    }

    const key =
      (
        attribute.taxonomy ||
        label
      )
        .normalize("NFC")
        .trim()
        .toLowerCase();

    if (seen.has(key)) {
      continue;
    }

    const terms =
      Array.from(
        new Set(
          attribute.terms
            .map((term) =>
              normalizeText(
                term.name,
                300,
              ),
            )
            .filter(Boolean),
        ),
      );

    if (!terms.length) {
      continue;
    }

    seen.add(key);

    rows.push({
      key,

      label,

      value:
        terms
          .slice(0, 100)
          .join(", "),
    });

    if (rows.length >= 100) {
      break;
    }
  }

  return rows;
}

// ==========================================
// Normalize Category Link
// ==========================================

function getCategoryHref(
  category: ProductDetails[
    "product"
  ]["categories"][number],
): string | null {
  if (category.link) {
    try {
      const normalized =
        normalizeNavigationLink(
          category.link,
        );

      if (
        normalized?.startsWith(
          "/product-category/",
        ) &&
        !normalized.includes("\\")
      ) {
        return normalized;
      }
    } catch {
      // Continue to slug fallback.
    }
  }

  let slug = category.slug.trim();

  try {
    slug =
      decodeURIComponent(slug);
  } catch {
    return null;
  }

  if (
    !slug ||
    slug === "." ||
    slug === ".." ||
    /[/\\?#%,\s\u0000-\u001F\u007F]/.test(
      slug,
    )
  ) {
    return null;
  }

  return `/product-category/${encodeURIComponent(
    slug,
  )}`;
}

// ==========================================
// Build Product Categories
// ==========================================

function buildCategories(
  details: ProductDetails,
): ProductInformationCategory[] {
  const categories:
    ProductInformationCategory[] = [];

  const seen =
    new Set<number>();

  for (
    const category of
      details.product.categories ?? []
  ) {
    if (
      !Number.isSafeInteger(
        category.id,
      ) ||
      category.id <= 0 ||
      seen.has(category.id)
    ) {
      continue;
    }

    const name =
      normalizeText(
        category.name,
        200,
      );

    if (!name) {
      continue;
    }

    seen.add(category.id);

    categories.push({
      id: category.id,

      name,

      href:
        getCategoryHref(
          category,
        ),
    });

    if (categories.length >= 50) {
      break;
    }
  }

  return categories;
}

// ==========================================
// Build Additional Product Information
// ==========================================

function buildAdditionalInformation(
  details: ProductDetails,
): ProductInformationRow[] {
  const product =
    details.product;

  const rows:
    ProductInformationRow[] = [];

  const sku =
    normalizeText(
      details.sku,
      200,
    );

  if (sku) {
    rows.push({
      key: "sku",

      label: "SKU",

      value: sku,
    });
  }

  rows.push({
    key: "product-type",

    label: "Product Type",

    value:
      getProductTypeLabel(
        details.type,
      ),
  });

  // Prefer WooCommerce formatted values
  // because the raw unit may be unknown.

  const formattedWeight =
    normalizeText(
      product.formatted_weight,
      200,
    );

  if (
    formattedWeight &&
    formattedWeight.toLowerCase() !== "n/a" &&
    formattedWeight.toLowerCase() !== "not applicable"
  ) {
    rows.push({
      key: "weight",

      label: "Weight",

      value:
        formattedWeight,
    });
  }

  const formattedDimensions =
    normalizeText(
      product.formatted_dimensions,
      200,
    );

  if (
    formattedDimensions &&
    formattedDimensions.toLowerCase() !== "n/a" &&
    formattedDimensions.toLowerCase() !== "not applicable"
  ) {
    rows.push({
      key: "dimensions",

      label: "Dimensions",

      value:
        formattedDimensions,
    });
  }

  return rows;
}

// ==========================================
// Retrieve Product Information
// ==========================================

export const getProductInformation = cache(
  (
    details: ProductDetails,
  ): ProductInformationData => {
    const product =
      details.product;

    const isPasswordProtected =
      product.is_password_protected === true;

    let descriptionHtml = "";

    let shortDescriptionHtml = "";

    // Do not bypass WooCommerce
    // protected content restrictions.

    if (!isPasswordProtected) {
      descriptionHtml =
        sanitizeProductHtml(
          product.description,
        );

      shortDescriptionHtml =
        sanitizeProductHtml(
          product.short_description,
        );
    }

    return {
      descriptionHtml,

      shortDescriptionHtml,

      specifications:
        buildSpecifications(
          details,
        ),

      additionalInformation:
        buildAdditionalInformation(
          details,
        ),

      categories:
        buildCategories(
          details,
        ),

      isPasswordProtected,
    };
  },
);
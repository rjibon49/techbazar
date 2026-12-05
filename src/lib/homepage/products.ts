import "server-only";

import {
  getProducts,
} from "@/lib/woocommerce/products";

import {
  buildHomepageProductQuery,
} from "./product-query";

import {
  normalizeProductLimit,
} from "./config";

import {
  sortSelectedProducts,
  getSelectedProductDiagnostics,
  type SelectedProductDiagnostics,
} from "./selected-products";

import type {
  HomepageSection,
} from "./types";

import type {
  WooProduct,
  WooProductQuery,
} from "@/types/woocommerce";

// ==========================================
// Homepage Product Result
// ==========================================

export interface HomepageProductSectionResult {
  status:
    | "ready"
    | "empty"
    | "invalid_configuration";

  products: WooProduct[];

  query: WooProductQuery | null;

  selection: SelectedProductDiagnostics | null;
}

// ==========================================
// Duplicate Product Protection
// ==========================================

function removeDuplicateProducts(
  products: WooProduct[],
): WooProduct[] {
  const seen = new Set<number>();

  return products.filter((product) => {
    if (
      !Number.isSafeInteger(product.id) ||
      product.id <= 0 ||
      seen.has(product.id)
    ) {
      return false;
    }

    seen.add(product.id);

    return true;
  });
}

// ==========================================
// Detailed Homepage Product Result
// ==========================================

export async function getHomepageProductSectionData(
  section: HomepageSection,
): Promise<HomepageProductSectionResult> {
  const query =
    buildHomepageProductQuery(
      section,
    );

  if (!query) {
    return {
      status: "invalid_configuration",

      products: [],

      query: null,

      selection: null,
    };
  }

  const limit =
    normalizeProductLimit(
      section.item_limit,
    );

  const response =
    await getProducts(query);

  let products =
    removeDuplicateProducts(
      response.items,
    );

  // Preserve manually selected product order.

  if (
    section.type === "selected_products" &&
    query.include?.length
  ) {
    products =
      sortSelectedProducts(
        products,
        query.include,
      );
  }

  products = products.slice(
    0,

    Math.min(
      limit,
      query.perPage ?? limit,
    ),
  );

  const selection =
    section.type === "selected_products" &&
    query.include?.length
      ? getSelectedProductDiagnostics(
          query.include,
          products,
        )
      : null;

  return {
    status:
      products.length > 0
        ? "ready"
        : "empty",

    products,

    query,

    selection,
  };
}

// ==========================================
// Backward-Compatible Product Service
// ==========================================

export async function getHomepageSectionProducts(
  section: HomepageSection,
): Promise<WooProduct[]> {
  const result =
    await getHomepageProductSectionData(
      section,
    );

  return result.products;
}
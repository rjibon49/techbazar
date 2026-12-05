import "server-only";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import { CACHE_TAGS } from "@/lib/cache/tags";

import { wooCommerceGet } from "./client";

import {
  storeProductSchema,
  storeProductsSchema,
} from "./schemas";

import { WooCommerceError } from "./errors";

import type {
  WooProduct,
  WooProductQuery,
  WooPaginatedResponse,
} from "@/types/woocommerce";

// ==========================================
// Retrieve Products
// ==========================================

export async function getProducts(
  query: WooProductQuery = {},
): Promise<WooPaginatedResponse<WooProduct>> {
  "use cache";

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 600,
  });

  cacheTag(CACHE_TAGS.PRODUCTS);

  // ==========================================
  // Normalize Advanced Filter Parameters
  // ==========================================

  const minPrice =
    typeof query.minPrice === "number" &&
    Number.isSafeInteger(query.minPrice) &&
    query.minPrice >= 0
      ? String(query.minPrice)
      : undefined;

  const maxPrice =
    typeof query.maxPrice === "number" &&
    Number.isSafeInteger(query.maxPrice) &&
    query.maxPrice >= 0
      ? String(query.maxPrice)
      : undefined;

  const validStockStatuses = [
    "instock",
    "outofstock",
    "onbackorder",
  ] as const;

  const stockStatuses = [
    ...new Set(
      (query.stockStatus ?? []).filter(
        (status) =>
          validStockStatuses.includes(status),
      ),
    ),
  ];

  // ==========================================
  // Structured WooCommerce Parameters
  // ==========================================

  const advancedParams: Record<
    string,
    string | number | boolean
  > = {};

  stockStatuses.forEach((status, index) => {
    advancedParams[
      `stock_status[${index}]`
    ] = status;
  });

  const attributes = (
    query.attributes ?? []
  )
    .filter(
      (item) =>
        /^pa_[a-z0-9_-]{1,50}$/.test(
          item.attribute,
        ) &&
        Number.isSafeInteger(item.termId) &&
        item.termId > 0,
    )
    .slice(0, 12);

  attributes.forEach((item, index) => {
    advancedParams[
      `attributes[${index}][attribute]`
    ] = item.attribute;

    advancedParams[
      `attributes[${index}][term_id]`
    ] = item.termId;

    advancedParams[
      `attributes[${index}][operator]`
    ] = "in";
  });

  if (attributes.length > 0) {
    advancedParams.attribute_relation =
      "and";
  }

  if (query.brand !== undefined) {
    advancedParams.brand_operator = "in";
  }

  // ==========================================
  // WooCommerce API Request
  // ==========================================

  const response =
    await wooCommerceGet<unknown>(
      "products",
      {
        namespace: "store",

        params: {
          page: query.page ?? 1,

          per_page: Math.min(
            Math.max(
              query.perPage ?? 24,
              1,
            ),
            100,
          ),

          search: query.search,

          sku: query.sku,

          slug: query.slug,

          category: query.category,

          brand: query.brand,

          include: query.include?.length
            ? query.include.join(",")
            : undefined,

          catalog_visibility:
            query.catalogVisibility ??
            "catalog",

          featured: query.featured,

          on_sale: query.onSale,

          min_price: minPrice,

          max_price: maxPrice,

          order:
            query.order ?? "desc",

          orderby:
            query.orderBy ?? "date",

          ...advancedParams,
        },
      },
    );

  const result =
    storeProductsSchema.safeParse(
      response.data,
    );

  if (!result.success) {
    throw new WooCommerceError(
      "Invalid product response structure",
      502,
      "INVALID_PRODUCT_DATA",
    );
  }

  return {
    items: result.data,

    total: response.total,

    totalPages: response.totalPages,
  };
}
// ==========================================
// Retrieve Product by ID
// ==========================================

export async function getProductById(
  id: number,
): Promise<WooProduct> {
  "use cache";

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 600,
  });

  cacheTag(CACHE_TAGS.PRODUCTS);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new WooCommerceError(
      "Invalid product ID",
      400,
      "INVALID_PRODUCT_ID",
    );
  }

  const response = await wooCommerceGet<unknown>(
    `products/${id}`,
    {
      namespace: "store",
    },
  );

  const result = storeProductSchema.safeParse(
    response.data,
  );

  if (!result.success) {
    throw new WooCommerceError(
      "Invalid product response structure",
      502,
      "INVALID_PRODUCT_DATA",
    );
  }

  return result.data;
}

// ==========================================
// Retrieve Product by Slug
// ==========================================

export async function getProductBySlug(
  slug: string,
): Promise<WooProduct | null> {
  "use cache";

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 600,
  });

  cacheTag(CACHE_TAGS.PRODUCTS);

  const cleanSlug = slug.trim();

  if (!cleanSlug) {
    return null;
  }

  const response = await getProducts({
    slug: cleanSlug,

    perPage: 1,

    catalogVisibility: "any",
  });

  return response.items[0] ?? null;
}

// ==========================================
// Retrieve Featured Products
// ==========================================

export async function getFeaturedProducts(
  limit = 8,
): Promise<WooProduct[]> {
  const response = await getProducts({
    featured: true,

    perPage: limit,

    catalogVisibility: "catalog",
  });

  return response.items;
}

// ==========================================
// Retrieve Sale Products
// ==========================================

export async function getSaleProducts(
  limit = 8,
): Promise<WooProduct[]> {
  const response = await getProducts({
    onSale: true,

    perPage: limit,

    catalogVisibility: "catalog",
  });

  return response.items;
}

// ==========================================
// Retrieve Latest Products
// ==========================================

export async function getLatestProducts(
  limit = 8,
): Promise<WooProduct[]> {
  const response = await getProducts({
    perPage: limit,

    orderBy: "date",

    order: "desc",

    catalogVisibility: "catalog",
  });

  return response.items;
}

// ==========================================
// Retrieve Best Selling Products
// ==========================================

export async function getBestSellingProducts(
  limit = 8,
): Promise<WooProduct[]> {
  const response = await getProducts({
    perPage: limit,

    orderBy: "popularity",

    order: "desc",

    catalogVisibility: "catalog",
  });

  return response.items;
}

// ==========================================
// Retrieve Top Rated Products
// ==========================================

export async function getTopRatedProducts(
  limit = 8,
): Promise<WooProduct[]> {
  const response = await getProducts({
    perPage: limit,

    orderBy: "rating",

    order: "desc",

    catalogVisibility: "catalog",
  });

  return response.items;
}

// ==========================================
// Retrieve Products by Category
// ==========================================

export async function getProductsByCategory(
  categoryId: number,
  limit = 12,
): Promise<WooProduct[]> {
  if (
    !Number.isSafeInteger(categoryId) ||
    categoryId <= 0
  ) {
    throw new WooCommerceError(
      "Invalid category ID",
      400,
      "INVALID_CATEGORY_ID",
    );
  }

  const response = await getProducts({
    category: categoryId,

    perPage: limit,

    orderBy: "date",

    order: "desc",

    catalogVisibility: "catalog",
  });

  return response.items;
}

// ==========================================
// Retrieve Manually Selected Products
// ==========================================

export async function getSelectedProducts(
  productIds: number[],
  limit = 12,
): Promise<WooProduct[]> {
  const validIds = Array.from(
    new Set(
      productIds.filter(
        (id) =>
          Number.isSafeInteger(id) &&
          id > 0,
      ),
    ),
  ).slice(0, 100);

  if (validIds.length === 0) {
    return [];
  }

  const safeLimit = Number.isFinite(limit)
    ? Math.min(
        Math.max(Math.floor(limit), 1),
        100,
      )
    : 12;

  const response = await getProducts({
    include: validIds.slice(0, safeLimit),

    perPage: Math.min(
      safeLimit,
      validIds.length,
    ),

    orderBy: "include",

    order: "asc",

    catalogVisibility: "catalog",
  });

  // Preserve the administrator's selected order.
  const positions = new Map(
    validIds.map((id, index) => [
      id,
      index,
    ]),
  );

  return [...response.items].sort(
    (a, b) =>
      (positions.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
      (positions.get(b.id) ?? Number.MAX_SAFE_INTEGER),
  );
}
import "server-only";

import { wooCommerceGet } from "@/lib/woocommerce/client";

import {
  storeProductsSchema,
  storeCategoriesSchema,
} from "@/lib/woocommerce/schemas";

import { WooCommerceError } from "@/lib/woocommerce/errors";

import {
  formatWooPrice,
} from "@/lib/woocommerce/price";

import {
  getProductPriceRange,
  hasProductDiscount,
} from "@/lib/product/pricing";

import {
  getSafeProductImage,
} from "@/lib/product/images";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import {
  SEARCH_CONFIG,
  normalizeSearchQuery,
  isPotentialSku,
} from "./schemas";

import type {
  WooProduct,
  WooPaginatedResponse,
} from "@/types/woocommerce";

import type {
  SearchProduct,
  SearchCategory,
  SearchSuggestionsResponse,
} from "@/types/search";

type SearchMode = "text" | "sku";

interface SearchOptions {
  page?: number;

  perPage?: number;

  mode?: SearchMode;
}

// ==========================================
// Public Product Search
// ==========================================

export async function searchProducts(
  query: string,
  options: SearchOptions = {},
): Promise<WooPaginatedResponse<WooProduct>> {
  const cleanQuery =
    normalizeSearchQuery(query);

  if (!cleanQuery) {
    return {
      items: [],
      total: 0,
      totalPages: 0,
    };
  }

  const page = Number.isSafeInteger(
    options.page,
  )
    ? Math.min(
        Math.max(options.page ?? 1, 1),
        SEARCH_CONFIG.maxPage,
      )
    : 1;

  const perPage = Number.isSafeInteger(
    options.perPage,
  )
    ? Math.min(
        Math.max(options.perPage ?? 24, 1),
        48,
      )
    : 24;

  const mode = options.mode ?? "text";

  if (
    mode === "sku" &&
    !isPotentialSku(cleanQuery)
  ) {
    return {
      items: [],
      total: 0,
      totalPages: 0,
    };
  }

  const response =
    await wooCommerceGet<unknown>(
      "products",
      {
        namespace: "store",

        params: {
          page,

          per_page: perPage,

          search:
            mode === "text"
              ? cleanQuery
              : undefined,

          sku:
            mode === "sku"
              ? cleanQuery
              : undefined,

          catalog_visibility: "search",

          order: "desc",

          orderby: "date",
        },
      },
    );

  const result =
    storeProductsSchema.safeParse(
      response.data,
    );

  if (!result.success) {
    throw new WooCommerceError(
      "Invalid search product data",
      502,
      "INVALID_SEARCH_DATA",
    );
  }

  return {
    items: result.data,

    total: response.total,

    totalPages: response.totalPages,
  };
}

// ==========================================
// Category Search
// ==========================================

async function searchCategories(
  query: string,
): Promise<SearchCategory[]> {
  const response =
    await wooCommerceGet<unknown>(
      "products/categories",
      {
        namespace: "store",

        params: {
          search: query,

          per_page:
            SEARCH_CONFIG.categoryLimit,

          hide_empty: true,
        },
      },
    );

  const result =
    storeCategoriesSchema.safeParse(
      response.data,
    );

  if (!result.success) {
    throw new WooCommerceError(
      "Invalid search category data",
      502,
      "INVALID_CATEGORY_DATA",
    );
  }

  return result.data.map((category) => {
    const permalink =
      normalizeNavigationLink(
        category.permalink,
      );

    const categoryUrl =
      permalink?.startsWith("/") &&
      !permalink.startsWith("//")
        ? permalink
        : `/product-category/${encodeURIComponent(
            category.slug,
          )}`;

    return {
      id: category.id,

      name: category.name,

      slug: category.slug,

      count: category.count,

      url: categoryUrl,
    };
  });
}

// ==========================================
// Convert Product to Lightweight Suggestion
// ==========================================

function toSearchProduct(
  product: WooProduct,
): SearchProduct {
  const image = product.images[0];

  return {
    id: product.id,

    name: product.name,

    slug: product.slug,

    sku: product.sku ?? "",

    image: getSafeProductImage(
      image?.src,
    ),

    imageAlt:
      image?.alt || product.name,

    price:
      getProductPriceRange(product) ??
      formatWooPrice(product.prices),

    regularPrice:
      hasProductDiscount(product)
        ? formatWooPrice(
            product.prices,
            "regular_price",
          )
        : "",

    onSale: product.on_sale,

    inStock: product.is_in_stock,
  };
}

// ==========================================
// Search Suggestions
// ==========================================

export async function getSearchSuggestions(
  query: string,
): Promise<SearchSuggestionsResponse> {
  const cleanQuery =
    normalizeSearchQuery(query);

  if (!cleanQuery) {
    return {
      query: "",

      products: [],

      categories: [],

      total: 0,

      mode: "text",

      partial: false,
    };
  }

  const [textResult, skuResult, categories] =
    await Promise.allSettled([
      searchProducts(cleanQuery, {
        perPage:
          SEARCH_CONFIG.suggestionLimit,

        mode: "text",
      }),

      isPotentialSku(cleanQuery)
        ? searchProducts(cleanQuery, {
            perPage:
              SEARCH_CONFIG.suggestionLimit,

            mode: "sku",
          })
        : Promise.resolve(null),

      searchCategories(cleanQuery),
    ]);

  const exactSkuProducts =
    skuResult.status === "fulfilled" &&
    skuResult.value
      ? skuResult.value.items.filter(
          (product) =>
            product.sku?.toLowerCase() ===
            cleanQuery.toLowerCase(),
        )
      : [];

  const useSkuMode =
    exactSkuProducts.length > 0;

  if (
    !useSkuMode &&
    textResult.status === "rejected"
  ) {
    throw textResult.reason;
  }

  const productResult =
    useSkuMode &&
    skuResult.status === "fulfilled"
      ? skuResult.value
      : textResult.status === "fulfilled"
        ? textResult.value
        : null;

  const products = useSkuMode
    ? exactSkuProducts
    : productResult?.items ?? [];

  return {
    query: cleanQuery,

    products: products
      .slice(0, SEARCH_CONFIG.suggestionLimit)
      .map(toSearchProduct),

    categories:
      categories.status === "fulfilled"
        ? categories.value
        : [],

    total: productResult?.total ?? null,

    mode: useSkuMode ? "sku" : "text",

    partial:
      categories.status === "rejected" ||
      skuResult.status === "rejected" ||
      textResult.status === "rejected",
  };
}
import "client-only";

import {
  wishlistCatalogRequestSchema,
  wishlistCatalogResponseSchema,

  type WishlistCatalogResponse,
} from "./catalog";

// ==========================================
// Retrieve Current Wishlist Products
// ==========================================

export async function fetchWishlistCatalog(
  productIds: number[],

  signal?: AbortSignal,
): Promise<WishlistCatalogResponse> {
  const ids = [
    ...new Set(productIds),
  ];

  if (ids.length === 0) {
    return {
      products: [],

      unavailableIds: [],
    };
  }

  const parsed =
    wishlistCatalogRequestSchema.safeParse({
      ids,
    });

  if (!parsed.success) {
    throw new Error(
      "Invalid wishlist product identifiers.",
    );
  }

  const query =
    new URLSearchParams({
      ids: parsed.data.ids.join(","),
    });

  const response =
    await fetch(
      `/api/wishlist/products?${query.toString()}`,

      {
        method: "GET",

        credentials: "same-origin",

        cache: "no-store",

        redirect: "error",

        headers: {
          Accept:
            "application/json",

          "X-TechBazar-Wishlist":
            "1",
        },

        signal: signal
          ? AbortSignal.any([
              signal,
              AbortSignal.timeout(70000),
            ])
          : AbortSignal.timeout(70000),
      },
    );

  if (!response.ok) {
    throw new Error(
      "Unable to retrieve wishlist products.",
    );
  }

  const payload: unknown =
    await response.json();

  const validated =
    wishlistCatalogResponseSchema.safeParse(
      payload,
    );

  if (!validated.success) {
    throw new Error(
      "Invalid wishlist catalog response.",
    );
  }

  const requested =
    new Set(parsed.data.ids);

  const products =
    validated.data.products.filter(
      (product) =>
        requested.has(product.id) &&

        product.is_password_protected !== true,
    );

  const available =
    new Set(
      products.map(
        (product) => product.id,
      ),
    );

  return {
    products,

    unavailableIds:
      parsed.data.ids.filter(
        (id) => !available.has(id),
      ),
  };
}
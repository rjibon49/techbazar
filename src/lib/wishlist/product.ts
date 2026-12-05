import type {
  WooProduct,
} from "@/types/woocommerce";

import {
  wishlistProductInputSchema,
  type WishlistProduct,
} from "./schemas";

// ==========================================
// Normalize WooCommerce Product
// ==========================================

export function createWishlistProduct(
  product: WooProduct,
): WishlistProduct | null {
  const image = product.images?.[0];

  const parsed =
    wishlistProductInputSchema.safeParse({
      id: product.id,

      slug: product.slug,

      name: product.name,

      type: product.type,

      sku: product.sku ?? "",

      image: image?.src
        ? {
            src: image.src,
            alt:
              image.alt ||
              product.name,
          }
        : null,
    });

  if (!parsed.success) {
    return null;
  }

  if (
    product.is_password_protected === true
  ) {
    return null;
  }

  return parsed.data;
}
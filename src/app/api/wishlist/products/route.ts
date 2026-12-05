import {
  NextRequest,
  NextResponse,
} from "next/server";

import { env } from "@/config/env";

import {
  storeProductSchema,
} from "@/lib/woocommerce/schemas";

import {
  wishlistCatalogRequestSchema,
  type WishlistCatalogResponse,
} from "@/lib/wishlist/catalog";

// ==========================================
// Private Response Configuration
// ==========================================

const RESPONSE_HEADERS = {
  "Cache-Control":
    "private, no-store, max-age=0",

  "X-Robots-Tag":
    "noindex, nofollow",

  "X-Content-Type-Options":
    "nosniff",
};

const BATCH_SIZE = 25;

// ==========================================
// JSON Response
// ==========================================

function json(
  data: unknown,
  status = 200,
) {
  return NextResponse.json(data, {
    status,

    headers:
      RESPONSE_HEADERS,
  });
}

// ==========================================
// Retrieve Product Batch
// ==========================================

async function fetchProducts(
  ids: number[],
): Promise<
  WishlistCatalogResponse["products"]
> {
  const baseUrl =
    env.WORDPRESS_URL.replace(/\/+$/, "");

  const url = new URL(
    `${baseUrl}/wp-json/wc/store/v1/products`,
  );

  url.searchParams.set(
    "include",
    ids.join(","),
  );

  url.searchParams.set(
    "per_page",
    String(ids.length),
  );

  const response =
    await fetch(url, {
      method: "GET",

      headers: {
        Accept: "application/json",

        "Cache-Control":
          "no-cache",
      },

      cache: "no-store",

      credentials: "omit",

      redirect: "error",

      signal:
        AbortSignal.timeout(15000),
    });

  if (!response.ok) {
    throw new Error(
      "Wishlist catalog request failed",
    );
  }

  const payload: unknown =
    await response.json();

  if (!Array.isArray(payload)) {
    throw new Error(
      "Invalid wishlist catalog response",
    );
  }

  const requestedIds =
    new Set(ids);

  const products:
    WishlistCatalogResponse["products"] = [];

  for (const candidate of payload) {
    const parsed =
      storeProductSchema.safeParse(
        candidate,
      );

    if (!parsed.success) {
      throw new Error(
        "Invalid wishlist product data",
      );
    }

    const product =
      parsed.data;

    if (
      !requestedIds.has(product.id) ||
      product.is_password_protected === true ||
      product.type === "variation"
    ) {
      continue;
    }

    products.push(product);
  }

  return products;
}

// ==========================================
// GET Wishlist Product Information
// ==========================================

export async function GET(
  request: NextRequest,
) {
  const fetchSite =
    request.headers.get(
      "sec-fetch-site",
    );

  if (
    (
      fetchSite &&
      fetchSite !== "same-origin"
    ) ||
    request.headers.get(
      "X-TechBazar-Wishlist",
    ) !== "1"
  ) {
    return json(
      {
        error:
          "Invalid wishlist request",

        code:
          "INVALID_WISHLIST_REQUEST",
      },
      403,
    );
  }

  const rawIds =
    request.nextUrl.searchParams.get(
      "ids",
    );

  if (
    !rawIds ||
    rawIds.length > 2000 ||
    !/^\d+(,\d+)*$/.test(rawIds)
  ) {
    return json(
      {
        error:
          "Invalid product identifiers",

        code:
          "INVALID_WISHLIST_IDS",
      },
      400,
    );
  }

  const ids = [
    ...new Set(
      rawIds
        .split(",")
        .map(Number),
    ),
  ];

  const parsed =
    wishlistCatalogRequestSchema
      .safeParse({ ids });

  if (!parsed.success) {
    return json(
      {
        error:
          "Invalid wishlist products",

        code:
          "INVALID_WISHLIST_IDS",
      },
      400,
    );
  }

  try {
    const products:
      WishlistCatalogResponse["products"] = [];

    // Limit each upstream request.

    for (
      let index = 0;
      index < ids.length;
      index += BATCH_SIZE
    ) {
      const batch =
        ids.slice(
          index,
          index + BATCH_SIZE,
        );

      const result =
        await fetchProducts(batch);

      products.push(...result);
    }

    const uniqueProducts =
      new Map(
        products.map(
          (product) => [
            product.id,
            product,
          ],
        ),
      );

    const orderedProducts =
      ids.flatMap((id) => {
        const product =
          uniqueProducts.get(id);

        return product
          ? [product]
          : [];
      });

    const unavailableIds =
      ids.filter(
        (id) =>
          !uniqueProducts.has(id),
      );

    return json({
      products: orderedProducts,
      unavailableIds,
    });
  } catch {
    return json(
      {
        error:
          "Unable to refresh wishlist products",

        code:
          "WISHLIST_CATALOG_UNAVAILABLE",
      },
      503,
    );
  }
}
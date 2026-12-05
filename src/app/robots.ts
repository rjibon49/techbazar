import type { MetadataRoute } from "next";

import { env } from "@/config/env";

export default function robots(): MetadataRoute.Robots {
  if (
    env.APP_ENV !== "production" ||
    !env.ENABLE_SEARCH_INDEXING
  ) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/account/",
        "/cart/",
        "/checkout/",
        "/wishlist/",
      ],
    },
  };
}
import { NextResponse, connection } from "next/server";

import { env } from "@/config/env";

import { wooCommerceGet } from "@/lib/woocommerce/client";

import { WooCommerceError } from "@/lib/woocommerce/errors";

// ==========================================
// WooCommerce Live Health Check
// ==========================================

export async function GET() {
  await connection();

  // Allow health diagnostics only in development.
  if (env.APP_ENV !== "development") {
    return new NextResponse(null, {
      status: 404,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  }

  // ==========================================
  // Direct API Connectivity Tests
  // ==========================================

  const names = [
    "store_products",
    "store_categories",
    "authenticated_rest_api",
  ] as const;

  const results = await Promise.allSettled([
    // Test public WooCommerce Products API.
    wooCommerceGet<unknown[]>("products", {
      namespace: "store",

      params: {
        per_page: 1,
      },
    }),

    // Test public WooCommerce Categories API.
    wooCommerceGet<unknown[]>("products/categories", {
      namespace: "store",

      params: {
        per_page: 1,
      },
    }),

    // Test authenticated WooCommerce REST API.
    wooCommerceGet<unknown[]>("products", {
      namespace: "rest",

      params: {
        per_page: 1,
        _fields: "id",
      },
    }),
  ]);

  // ==========================================
  // Process Health Check Results
  // ==========================================

  const checks = results.map((result, index) => {
    if (result.status === "fulfilled") {
      return {
        name: names[index],
        status: "connected",
      };
    }

    const error = result.reason;

    return {
      name: names[index],

      status: "failed",

      code:
        error instanceof WooCommerceError
          ? error.code
          : "UNKNOWN_ERROR",

      upstreamStatus:
        error instanceof WooCommerceError
          ? error.status
          : null,
    };
  });

  // Determine overall service health.
  const healthy = results.every(
    (result) => result.status === "fulfilled",
  );

  // ==========================================
  // Return Health Check Response
  // ==========================================

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",

      service: "techbazar-woocommerce",

      checks,

      timestamp: new Date().toISOString(),
    },

    {
      status: healthy ? 200 : 503,

      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
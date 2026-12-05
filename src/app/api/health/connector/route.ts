import {
  NextResponse,
  connection,
} from "next/server";

import { env } from "@/config/env";

import {
  wordpressGet,
} from "@/lib/wordpress/client";

import {
  WordPressError,
} from "@/lib/wordpress/errors";

import {
  connectorHealthSchema,
  settingsSchema,
  menusSchema,
  bannersSchema,
  homepageSchema,
  footerSchema,
} from "@/lib/wordpress/schemas";

export async function GET() {
  await connection();

  if (env.APP_ENV !== "development") {
    return new NextResponse(null, {
      status: 404,

      headers: {
        "Cache-Control": "no-store",
      },
    });
  }

  const names = [
    "connector_health",
    "general_settings",
    "navigation_menus",
    "banners",
    "homepage",
    "footer",
  ] as const;

  const results = await Promise.allSettled([
    wordpressGet(
      "health",
      connectorHealthSchema,
    ),

    wordpressGet(
      "settings",
      settingsSchema,
    ),

    wordpressGet(
      "menus",
      menusSchema,
    ),

    wordpressGet(
      "banners",
      bannersSchema,
    ),

    wordpressGet(
      "homepage",
      homepageSchema,
    ),

    wordpressGet(
      "footer",
      footerSchema,
    ),
  ]);

  const checks = results.map(
    (result, index) => {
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
          error instanceof WordPressError
            ? error.code
            : "UNKNOWN_ERROR",

        upstreamStatus:
          error instanceof WordPressError
            ? error.status
            : null,
      };
    },
  );

  const healthy = results.every(
    (result) =>
      result.status === "fulfilled",
  );

  return NextResponse.json(
    {
      status: healthy
        ? "ok"
        : "degraded",

      service: "techbazar-connector",

      checks,

      timestamp: new Date().toISOString(),
    },
    {
      status: healthy ? 200 : 503,

      headers: {
        "Cache-Control":
          "no-store, max-age=0",
      },
    },
  );
}
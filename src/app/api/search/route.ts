import {
  NextResponse,
  connection,
} from "next/server";

import {
  normalizeSearchQuery,
} from "@/lib/search/schemas";

import {
  getSearchSuggestions,
} from "@/lib/search/service";

import {
  checkRateLimit,
} from "@/lib/security/rate-limit";

import { env } from "@/config/env";

function json(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
) {
  return NextResponse.json(data, {
    status,

    headers: {
      "Cache-Control": "no-store",

      "X-Content-Type-Options": "nosniff",

      ...extraHeaders,
    },
  });
}

export async function GET(
  request: Request,
) {
  await connection();

  const url = new URL(request.url);

  const query = normalizeSearchQuery(
    url.searchParams.get("q"),
  );

  if (!query) {
    return json(
      {
        status: "error",

        message:
          "Enter a search query between 2 and 120 characters.",
      },
      400,
    );
  }

  // Conservative process-wide protection.
  // Replace with trusted client-level limits
  // during production deployment.

  const rateLimit = checkRateLimit(
    "search:global",
    120,
    60000,
  );

  if (!rateLimit.allowed) {
    return json(
      {
        status: "error",

        message:
          "Too many search requests. Please try again.",
      },
      429,
      {
        "Retry-After": String(
          rateLimit.retryAfter,
        ),
      },
    );
  }

  try {
    const results =
      await getSearchSuggestions(query);

    return json(results);
  } catch (error) {
    if (env.APP_ENV === "development") {
      console.error(
        "[TechBazar Search]",
        error instanceof Error
          ? error.message
          : "Unknown error",
      );
    }

    return json(
      {
        status: "error",

        message:
          "Search is temporarily unavailable.",
      },
      503,
    );
  }
}
import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  parseProductReviewQuery,
} from "@/lib/product-details/review-query";

import {
  getProductReviews,
} from "@/lib/product-details/review-service";

// ==========================================
// GET Product Reviews
// ==========================================

export async function GET(
  request: NextRequest,
) {
  const query =
    parseProductReviewQuery(
      request.nextUrl.searchParams,
    );

  if (!query) {
    return NextResponse.json(
      {
        error:
          "Invalid product review query",
      },
      {
        status: 400,

        headers: {
          "Cache-Control":
            "no-store",
        },
      },
    );
  }

  try {
    const result =
      await getProductReviews(
        query,
      );

    if (
      result.status !== "ready"
    ) {
      return NextResponse.json(
        {
          error:
            "Product reviews are temporarily unavailable",
        },
        {
          status: 503,

          headers: {
            "Cache-Control":
              "no-store",
          },
        },
      );
    }

    return NextResponse.json(
      result.data,
      {
        headers: {
          "Cache-Control":
            "public, max-age=30, s-maxage=60, stale-while-revalidate=120",

          "X-Robots-Tag":
            "noindex, nofollow",
        },
      },
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "Unable to retrieve product reviews",
      },
      {
        status: 503,

        headers: {
          "Cache-Control":
            "no-store",
        },
      },
    );
  }
}
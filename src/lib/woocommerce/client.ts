import "server-only";

import { env } from "@/config/env";
import { WooCommerceError } from "./errors";

type QueryValue = string | number | boolean | undefined;

type QueryParams = Record<string, QueryValue>;

type WooCommerceNamespace = "store" | "rest";

interface RequestOptions {
  namespace?: WooCommerceNamespace;
  params?: QueryParams;
}

interface ApiResponse<T> {
  data: T;
  total: number | null;
  totalPages: number | null;
}

function buildUrl(
  endpoint: string,
  namespace: WooCommerceNamespace,
  params?: QueryParams,
): URL {
  const cleanEndpoint = endpoint.replace(/^\/+/, "");

  if (!/^[a-zA-Z0-9_/-]+$/.test(cleanEndpoint)) {
    throw new WooCommerceError(
      "Invalid WooCommerce endpoint",
      400,
      "INVALID_ENDPOINT",
    );
  }

  const baseUrl = env.WORDPRESS_URL.replace(/\/+$/, "");

  const apiPath =
    namespace === "rest"
      ? "wp-json/wc/v3"
      : "wp-json/wc/store/v1";

  const url = new URL(
    `${baseUrl}/${apiPath}/${cleanEndpoint}`,
  );

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url;
}

function buildHeaders(
  namespace: WooCommerceNamespace,
): Headers {
  const headers = new Headers({
    Accept: "application/json",
  });

  if (namespace === "rest") {
    const key = env.WOOCOMMERCE_CONSUMER_KEY;
    const secret = env.WOOCOMMERCE_CONSUMER_SECRET;

    if (!key || !secret) {
      throw new WooCommerceError(
        "WooCommerce credentials are not configured",
        500,
        "MISSING_CREDENTIALS",
      );
    }

    const credentials = Buffer.from(
      `${key}:${secret}`,
      "utf-8",
    ).toString("base64");

    headers.set(
      "Authorization",
      `Basic ${credentials}`,
    );
  }

  return headers;
}

export async function wooCommerceGet<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const namespace = options.namespace ?? "store";

  const url = buildUrl(
    endpoint,
    namespace,
    options.params,
  );

  const headers = buildHeaders(namespace);

  try {
    if (env.APP_ENV === "development") {
      console.log("[WooCommerce] Request:", {
        url: url.toString(),
        namespace,
      });
    }

    const response = await fetch(url.toString(), {
      method: "GET",
      headers,

      cache: "no-store",

      redirect: "error",

      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new WooCommerceError(
        `WooCommerce request failed (${response.status})`,
        response.status,
        "UPSTREAM_REQUEST_FAILED",
      );
    }

    const contentType =
      response.headers.get("content-type") ?? "";

    if (!contentType.includes("application/json")) {
      throw new WooCommerceError(
        "WooCommerce returned an invalid response",
        502,
        "INVALID_RESPONSE",
      );
    }

    const data = (await response.json()) as T;

    const total = response.headers.get("x-wp-total");

    const totalPages = response.headers.get(
      "x-wp-totalpages",
    );

    return {
      data,
      total: total !== null ? Number(total) : null,
      totalPages:
        totalPages !== null
          ? Number(totalPages)
          : null,
    };
  } catch (error) {
    if (env.APP_ENV === "development") {
      console.error("[WooCommerce] Request failed:", {
        endpoint: url.pathname,
        namespace,
        message:
          error instanceof Error
            ? error.message
            : "Unknown error",
        cause:
          error instanceof Error
            ? error.cause
            : undefined,
      });
    }

    if (error instanceof WooCommerceError) {
      throw error;
    }

    if (
      error instanceof Error &&
      (error.name === "TimeoutError" ||
        error.name === "AbortError")
    ) {
      throw new WooCommerceError(
        "WooCommerce request timed out",
        504,
        "REQUEST_TIMEOUT",
      );
    }

    throw new WooCommerceError(
      "Unable to connect to WooCommerce",
      502,
      "CONNECTION_FAILED",
    );
  }
}
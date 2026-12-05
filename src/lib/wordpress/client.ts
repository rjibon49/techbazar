import "server-only";

import { z } from "zod";

import { env } from "@/config/env";

import { WordPressError } from "./errors";

export const CONNECTOR_ENDPOINTS = [
  "health",
  "settings",
  "menus",
  "banners",
  "homepage",
  "footer",
] as const;

export type ConnectorEndpoint =
  (typeof CONNECTOR_ENDPOINTS)[number];

type QueryValue =
  | string
  | number
  | boolean
  | undefined;

type QueryParams = Record<string, QueryValue>;

interface RequestOptions {
  params?: QueryParams;
}

function buildUrl(
  endpoint: ConnectorEndpoint,
  params?: QueryParams,
): URL {
  if (!CONNECTOR_ENDPOINTS.includes(endpoint)) {
    throw new WordPressError(
      "Invalid connector endpoint",
      400,
      "INVALID_ENDPOINT",
    );
  }

  const baseUrl = env.WORDPRESS_URL.replace(
    /\/+$/,
    "",
  );

  const url = new URL(
    `${baseUrl}/wp-json/techbazar/v1/${endpoint}`,
  );

  if (params) {
    for (const [key, value] of Object.entries(
      params,
    )) {
      if (value !== undefined) {
        url.searchParams.set(
          key,
          String(value),
        );
      }
    }
  }

  return url;
}

export async function wordpressGet<
  TSchema extends z.ZodType,
>(
  endpoint: ConnectorEndpoint,
  schema: TSchema,
  options: RequestOptions = {},
): Promise<z.infer<TSchema>> {
  const url = buildUrl(
    endpoint,
    options.params,
  );

  try {
    if (env.APP_ENV === "development") {
      console.info("[TechBazar Connector]", {
        endpoint,
        url: url.toString(),
      });
    }

    const response = await fetch(
      url.toString(),
      {
        method: "GET",

        headers: {
          Accept: "application/json",
        },

        cache: "no-store",

        redirect: "error",

        signal: AbortSignal.timeout(15000),
      },
    );

    if (!response.ok) {
      throw new WordPressError(
        `Connector API failed (${response.status})`,
        response.status,
        "UPSTREAM_REQUEST_FAILED",
      );
    }

    const contentType =
      response.headers.get(
        "content-type",
      ) ?? "";

    if (
      !contentType
        .toLowerCase()
        .includes("application/json")
    ) {
      throw new WordPressError(
        "Invalid connector response",
        502,
        "INVALID_RESPONSE",
      );
    }

    let data: unknown;

    try {
      data = await response.json();
    } catch {
      throw new WordPressError(
        "Connector returned invalid JSON",
        502,
        "INVALID_JSON",
      );
    }

    const result = schema.safeParse(data);

    if (!result.success) {
      if (env.APP_ENV === "development") {
        console.error(
          "[TechBazar Connector] Validation failed",
          {
            endpoint,

            issues: result.error.issues.map(
              (issue) => ({
                path: issue.path.join("."),
                message: issue.message,
              }),
            ),
          },
        );
      }

      throw new WordPressError(
        "Invalid connector response structure",
        502,
        "INVALID_SCHEMA",
      );
    }

    return result.data;
  } catch (error) {
    if (error instanceof WordPressError) {
      throw error;
    }

    if (env.APP_ENV === "development") {
      console.error(
        "[TechBazar Connector] Request failed",
        {
          endpoint,

          message:
            error instanceof Error
              ? error.message
              : "Unknown error",

          cause:
            error instanceof Error
              ? error.cause
              : undefined,
        },
      );
    }

    if (
      error instanceof Error &&
      (
        error.name === "TimeoutError" ||
        error.name === "AbortError"
      )
    ) {
      throw new WordPressError(
        "Connector request timed out",
        504,
        "REQUEST_TIMEOUT",
      );
    }

    throw new WordPressError(
      "Unable to connect to WordPress connector",
      502,
      "CONNECTION_FAILED",
    );
  }
}
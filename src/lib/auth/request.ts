import "server-only";

import type {
  NextRequest,
} from "next/server";

import { env } from "@/config/env";

import { AUTH_CONFIG } from "./config";

import { AuthError } from "./errors";

// ==========================================
// Authentication Request Header
// ==========================================

export const AUTH_REQUEST_HEADER =
  "X-TechBazar-Auth";

// ==========================================
// Resolve Allowed Storefront Origin
// ==========================================

function getAllowedOrigin(
  request: NextRequest,
): string {
  if (
    env.APP_ENV === "development"
  ) {
    return request.nextUrl.origin;
  }

  return new URL(
    env.NEXT_PUBLIC_SITE_URL,
  ).origin;
}

// ==========================================
// Validate Authentication Request
// ==========================================

export function validateAuthRequest(
  request: NextRequest,
  mutation = false,
): void {
  const requestHeader =
    request.headers.get(
      AUTH_REQUEST_HEADER,
    );

  if (requestHeader !== "1") {
    throw new AuthError(
      "INVALID_REQUEST",
    );
  }

  const fetchSite =
    request.headers.get(
      "sec-fetch-site",
    );

  if (
    fetchSite &&
    fetchSite !== "same-origin"
  ) {
    throw new AuthError(
      "INVALID_ORIGIN",
    );
  }

  const origin =
    request.headers.get("origin");

  const allowedOrigin =
    getAllowedOrigin(request);

  if (
    origin &&
    origin !== allowedOrigin
  ) {
    throw new AuthError(
      "INVALID_ORIGIN",
    );
  }

  if (mutation && !origin) {
    throw new AuthError(
      "INVALID_ORIGIN",
    );
  }
}

// ==========================================
// Read Bounded Authentication JSON Body
// ==========================================

export async function readAuthJsonBody(
  request: NextRequest,
): Promise<unknown> {
  const contentType =
    request.headers
      .get("content-type")
      ?.split(";")[0]
      .trim()
      .toLowerCase();

  if (
    contentType !== "application/json"
  ) {
    throw new AuthError(
      "UNSUPPORTED_CONTENT_TYPE",
    );
  }

  const contentLength =
    request.headers.get(
      "content-length",
    );

  if (
    contentLength !== null &&
    Number(contentLength) >
      AUTH_CONFIG.request.maximumBodyBytes
  ) {
    throw new AuthError(
      "REQUEST_TOO_LARGE",
    );
  }

  if (!request.body) {
    throw new AuthError(
      "INVALID_REQUEST",
    );
  }

  const reader =
    request.body.getReader();

  const decoder =
    new TextDecoder("utf-8", {
      fatal: true,
    });

  let size = 0;

  let text = "";

  try {
    while (true) {
      const { done, value } =
        await reader.read();

      if (done) {
        break;
      }

      size += value.byteLength;

      if (
        size >
        AUTH_CONFIG.request.maximumBodyBytes
      ) {
        await reader
          .cancel()
          .catch(() => undefined);

        throw new AuthError(
          "REQUEST_TOO_LARGE",
        );
      }

      text += decoder.decode(value, {
        stream: true,
      });
    }

    text += decoder.decode();

    return JSON.parse(text) as unknown;
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }

    throw new AuthError(
      "INVALID_REQUEST",
    );
  } finally {
    reader.releaseLock();
  }
}
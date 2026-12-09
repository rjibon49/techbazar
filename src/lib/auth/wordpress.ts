import "server-only";

import { z } from "zod";

import { env } from "@/config/env";

import { AUTH_CONFIG } from "./config";

import { AuthError } from "./errors";

// ==========================================
// Private Authentication Configuration
// ==========================================

const AUTH_SERVICE_HEADER =
  "X-TechBazar-Auth-Key";

// ==========================================
// Allowed Authentication Endpoints
// ==========================================

const AUTH_ENDPOINTS = [
  "health",
] as const;

type AuthEndpoint =
  (typeof AUTH_ENDPOINTS)[number];

// ==========================================
// Authentication Health Schema
// ==========================================

export const authHealthSchema = z.object({
  status: z.literal("ok"),

  service: z.literal(
    "techbazar-customer-auth",
  ),

  version: z.string().min(1),

  credentialVerification: z.boolean(),

  sessions: z.boolean(),

  registration: z.boolean(),

  emailVerification: z.boolean(),

  passwordRecovery: z.boolean(),
});

export type AuthHealth =
  z.infer<typeof authHealthSchema>;

// ==========================================
// Resolve Service Secret
// ==========================================

function getServiceSecret(): string {
  const secret =
    process.env.TECHBAZAR_AUTH_SERVICE_SECRET;

  if (
    typeof secret !== "string" ||
    !/^[a-f0-9]{64}$/.test(secret)
  ) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  return secret;
}

// ==========================================
// Resolve Secure WordPress Auth URL
// ==========================================

function buildAuthUrl(
  endpoint: AuthEndpoint,
): URL {
  if (!AUTH_ENDPOINTS.includes(endpoint)) {
    throw new AuthError(
      "INVALID_REQUEST",
    );
  }

  const baseUrl =
    env.WORDPRESS_URL.replace(/\/+$/, "");

  const url = new URL(
    `${baseUrl}/wp-json/techbazar/v1/auth/${endpoint}`,
  );

  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  return url;
}

// ==========================================
// Private Authentication Request
// ==========================================

async function wordpressAuthGet<
  TSchema extends z.ZodType,
>(
  endpoint: AuthEndpoint,
  schema: TSchema,
): Promise<z.infer<TSchema>> {
  const url =
    buildAuthUrl(endpoint);

  const secret =
    getServiceSecret();

  try {
    const response = await fetch(
      url,
      {
        method: "GET",

        headers: {
          Accept: "application/json",

          "Cache-Control":
            "no-cache, no-store",

          [AUTH_SERVICE_HEADER]:
            secret,
        },

        cache: "no-store",

        credentials: "omit",

        redirect: "error",

        signal: AbortSignal.timeout(
          AUTH_CONFIG.request.upstreamTimeoutMs,
        ),
      },
    );

    if (!response.ok) {
      throw new AuthError(
        "AUTH_UNAVAILABLE",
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
      throw new AuthError(
        "AUTH_UNAVAILABLE",
      );
    }

    const payload: unknown =
      await response.json();

    const parsed =
      schema.safeParse(payload);

    if (!parsed.success) {
      throw new AuthError(
        "AUTH_UNAVAILABLE",
      );
    }

    return parsed.data;
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }

    if (
      error instanceof Error &&
      (
        error.name === "AbortError" ||
        error.name === "TimeoutError"
      )
    ) {
      throw new AuthError(
        "AUTH_TIMEOUT",
      );
    }

    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }
}

// ==========================================
// Public Server-side Auth Health Function
// ==========================================

export function getWordPressAuthHealth():
  Promise<AuthHealth> {
  return wordpressAuthGet(
    "health",
    authHealthSchema,
  );
}
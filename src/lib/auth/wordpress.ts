import "server-only";

import { z } from "zod";

import { env } from "@/config/env";

import { AUTH_CONFIG } from "./config";

import { AuthError } from "./errors";

import {
  authSessionResponseSchema,
  authSessionTokenSchema,
} from "./schemas";

// ==========================================
// Private Authentication Headers
// ==========================================

const AUTH_SERVICE_HEADER =
  "X-TechBazar-Auth-Key";

const AUTH_SESSION_HEADER =
  "X-TechBazar-Session";

// ==========================================
// Allowed Authentication Endpoints
// ==========================================

const AUTH_ENDPOINTS = [
  "health",
  "session",
  "session/revoke",
] as const;

type AuthEndpoint =
  (typeof AUTH_ENDPOINTS)[number];

type AuthMethod =
  | "GET"
  | "POST";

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

  sessionDatabase: z.object({
    ready: z.boolean(),

    schemaVersion: z.string().min(1),

    cleanupScheduled: z.boolean(),
  }),

  registration: z.boolean(),

  emailVerification: z.boolean(),

  passwordRecovery: z.boolean(),
});

export type AuthHealth =
  z.infer<typeof authHealthSchema>;

// ==========================================
// Session Revocation Schema
// ==========================================

const revokeSessionResponseSchema =
  z.object({
    success: z.literal(true),
  });

// ==========================================
// Safe Upstream Error Schema
// ==========================================

const upstreamErrorSchema =
  z.object({
    code: z.string(),
  });

// ==========================================
// Resolve Private Service Secret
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
// Resolve Secure Auth Endpoint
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
// Normalize Upstream Authentication Errors
// ==========================================

function normalizeUpstreamError(
  status: number,
  payload: unknown,
): AuthError {
  const parsed =
    upstreamErrorSchema.safeParse(
      payload,
    );

  const code =
    parsed.success
      ? parsed.data.code
      : null;

  if (
    status === 401 &&
    code === "SESSION_EXPIRED"
  ) {
    return new AuthError(
      "SESSION_EXPIRED",
    );
  }

  if (status === 429) {
    return new AuthError(
      "RATE_LIMITED",
    );
  }

  if (status === 504) {
    return new AuthError(
      "AUTH_TIMEOUT",
    );
  }

  // Service authorization failures must
  // not be treated as customer logout.

  return new AuthError(
    "AUTH_UNAVAILABLE",
  );
}

// ==========================================
// Central Authentication Transport
// ==========================================

async function wordpressAuthRequest<
  TSchema extends z.ZodType,
>(
  endpoint: AuthEndpoint,

  method: AuthMethod,

  schema: TSchema,

  token?: string,
): Promise<z.infer<TSchema>> {
  const url =
    buildAuthUrl(endpoint);

  const secret =
    getServiceSecret();

  if (
    token !== undefined &&
    !authSessionTokenSchema
      .safeParse(token)
      .success
  ) {
    throw new AuthError(
      "SESSION_EXPIRED",
    );
  }

  const headers = new Headers({
    Accept: "application/json",

    "Cache-Control":
      "no-cache, no-store",

    [AUTH_SERVICE_HEADER]:
      secret,
  });

  if (token !== undefined) {
    headers.set(
      AUTH_SESSION_HEADER,
      token,
    );
  }

  if (method === "POST") {
    headers.set(
      "Content-Type",
      "application/json",
    );
  }

  try {
    const response =
      await fetch(url, {
        method,

        headers,

        ...(method === "POST"
          ? {
              body: JSON.stringify({}),
            }
          : {}),

        cache: "no-store",

        credentials: "omit",

        redirect: "error",

        signal: AbortSignal.timeout(
          AUTH_CONFIG.request.upstreamTimeoutMs,
        ),
      });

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

    if (!response.ok) {
      throw normalizeUpstreamError(
        response.status,
        payload,
      );
    }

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
        error.name === "TimeoutError" ||
        error.name === "AbortError"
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
// Authentication Service Health
// ==========================================

export function getWordPressAuthHealth():
  Promise<AuthHealth> {
  return wordpressAuthRequest(
    "health",

    "GET",

    authHealthSchema,
  );
}

// ==========================================
// Retrieve Customer Session
// ==========================================

export function getWordPressAuthSession(
  token: string,
) {
  return wordpressAuthRequest(
    "session",

    "GET",

    authSessionResponseSchema,

    token,
  );
}

// ==========================================
// Revoke Customer Session
// ==========================================

export function revokeWordPressAuthSession(
  token: string,
) {
  return wordpressAuthRequest(
    "session/revoke",

    "POST",

    revokeSessionResponseSchema,

    token,
  );
}
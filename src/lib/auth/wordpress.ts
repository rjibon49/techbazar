import "server-only";

import { z } from "zod";
import { env } from "@/config/env";
import { AUTH_CONFIG } from "./config";
import { AuthError } from "./errors";

import {
  authSessionResponseSchema,
  authSessionTokenSchema,
  registerSchema,
  registerResponseSchema,
  loginSchema,
  wordpressLoginResponseSchema,
  logoutResponseSchema,
  verifyEmailSchema,
  verifyEmailResponseSchema,
  resendVerificationSchema,
  resendVerificationResponseSchema,
  forgotPasswordSchema,
  forgotPasswordResponseSchema,
  resetPasswordSchema,
  resetPasswordResponseSchema,
  type RegisterInput,
  type LoginInput,
  type VerifyEmailInput,
  type ResendVerificationInput,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from "./schemas";

import {
  ACCOUNT_CART_CONFIG,
  accountCartResponseSchema,
  accountCartUpdateSchema,
  type AccountCartUpdate,
  type AccountCartResponse,
} from "@/lib/cart/account-schemas";

import {
  cartMigrationStatusInputSchema,
  cartMigrationStatusResponseSchema,
  cartMigrationInputSchema,
  cartMigrationResponseSchema,
  cartMigrationIdentityInputSchema,
  cartMigrationIdentityResponseSchema,

  type CartMigrationIdentity,
  type CartMigrationStatusInput,
  type CartMigrationStatusResponse,
  type CartMigrationInput,
  type CartMigrationResponse,
} from "@/lib/cart/migration-schemas";

import {
  accountWishlistResponseSchema,
  accountWishlistUpdateSchema,

  type AccountWishlistResponse,
  type AccountWishlistUpdate,
} from "@/lib/wishlist/account-schemas";

// ==========================================
// Private Authentication Headers
// ==========================================

const AUTH_SERVICE_HEADER =
  "X-TechBazar-Auth-Key";

const AUTH_SESSION_HEADER =
  "X-TechBazar-Session";

const AUTH_CLIENT_IP_HEADER =
  "X-TechBazar-Client-IP";

// ==========================================
// Allowed Authentication Endpoints
// ==========================================

const AUTH_ENDPOINTS = [
  "health",

  "session",
  "session/revoke",

  "register",
  "login",
  "logout-all",

  "verify-email",
  "resend-verification",

  "forgot-password",
  "reset-password",

  "account/cart",

  "account/cart/migration-identity",
  "account/cart/migration-status",
  "account/cart/migrate",

  "account/wishlist",
] as const;

type AuthEndpoint =
  (typeof AUTH_ENDPOINTS)[number];

type AuthMethod = "GET" | "POST";

interface AuthRequestOptions {
  token?: string;

  clientIp?: string;

  body?: unknown;
}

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

  registrationDatabase: z.object({
    ready: z.boolean(),

    schemaVersion: z.string().min(1),
  }).optional(),

  login: z.boolean(),

  logout: z.boolean(),

  logoutAll: z.boolean(),

  emailVerification: z.boolean(),

  passwordRecovery: z.boolean(),
  challengeDatabase: z.object({
    ready: z.boolean(),

    schemaVersion: z.string().min(1),
  }),

  accountData: z.boolean().optional(),

  accountDataDatabase: z.object({
    ready: z.boolean(),

    schemaVersion: z.string().min(1),
  }).optional(),

  cartMigration: z.boolean().optional(),

  cartMigrationDatabase: z
    .object({
      ready: z.boolean(),

      schemaVersion: z.string().min(1),
    })
    .optional(),
});

export type AuthHealth =
  z.infer<typeof authHealthSchema>;

// ==========================================
// Safe Upstream Error Schema
// ==========================================

const upstreamErrorSchema =
  z.object({
    code: z.string(),
  });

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
// Resolve Secure Authentication Endpoint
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
    upstreamErrorSchema.safeParse(payload);

  const code =
    parsed.success
      ? parsed.data.code
      : null;

  if (status === 400) {
    if (code === "INVALID_INPUT") {
      return new AuthError(
        "INVALID_INPUT",
      );
    }

    if (code === "INVALID_REQUEST") {
      return new AuthError(
        "INVALID_REQUEST",
      );
    }

    if (code === "REGISTRATION_FAILED") {
      return new AuthError(
        "REGISTRATION_FAILED",
      );
    }

    if (code === "INVALID_VERIFICATION_CODE") {
      return new AuthError(
        "INVALID_VERIFICATION_CODE",
      );
    }

    if (code === "INVALID_RESET_TOKEN") {
      return new AuthError(
        "INVALID_RESET_TOKEN",
      );
    }
  }

  if (status === 401) {
    if (code === "SESSION_EXPIRED") {
      return new AuthError(
        "SESSION_EXPIRED",
      );
    }

    if (code === "INVALID_CREDENTIALS") {
      return new AuthError(
        "INVALID_CREDENTIALS",
      );
    }
  }

  if (status === 403) {
    if (code === "EMAIL_VERIFICATION_REQUIRED") {
      return new AuthError(
        "EMAIL_VERIFICATION_REQUIRED",
      );
    }

    if (code === "ACCOUNT_UNAVAILABLE") {
      return new AuthError(
        "INVALID_CREDENTIALS",
      );
    }
  }

  // ========================================
  // Account Data Revision Conflict
  // ========================================

  if (
    status === 409 &&
    code === "ACCOUNT_DATA_CONFLICT"
  ) {
    return new AuthError(
      "ACCOUNT_DATA_CONFLICT",
    );
  }

  // ========================================
  // Request Validation
  // ========================================

  if (status === 413) {
    return new AuthError(
      "REQUEST_TOO_LARGE",
    );
  }

  if (status === 415) {
    return new AuthError(
      "UNSUPPORTED_CONTENT_TYPE",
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

  // Service authorization failures
  // are not customer credential failures.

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

  options: AuthRequestOptions = {},
): Promise<z.infer<TSchema>> {
  const url =
    buildAuthUrl(endpoint);

  const secret =
    getServiceSecret();

  const {
    token,
    clientIp,
    body,
  } = options;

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

  if (clientIp !== undefined) {
    headers.set(
      AUTH_CLIENT_IP_HEADER,
      clientIp,
    );
  }

  if (method === "POST") {
    headers.set(
      "Content-Type",
      "application/json",
    );
  }

  try {
    const response = await fetch(
      url,
      {
        method,

        headers,

        ...(method === "POST"
          ? {
              body: JSON.stringify(
                body ?? {},
              ),
            }
          : {}),

        cache: "no-store",

        credentials: "omit",

        redirect: "error",

        signal: AbortSignal.timeout(
          AUTH_CONFIG.request.upstreamTimeoutMs,
        ),
      },
    );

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

    { token },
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

    logoutResponseSchema,

    { token },
  );
}

// ==========================================
// Register WordPress Customer
// ==========================================

export function registerWordPressCustomer(
  input: RegisterInput,

  clientIp: string,

  registrationToken: string,
) {
  const parsed =
    registerSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthError("INVALID_INPUT");
  }

  return wordpressAuthRequest(
    "register",

    "POST",

    registerResponseSchema,

    {
      body: parsed.data,

      clientIp,

      token: registrationToken,
    },
  );
}

// ==========================================
// Authenticate WordPress Customer
// ==========================================

export function loginWordPressCustomer(
  input: LoginInput,

  clientIp: string,

  previousToken?: string,
) {
  const parsed =
    loginSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  return wordpressAuthRequest(
    "login",

    "POST",

    wordpressLoginResponseSchema,

    {
      body: parsed.data,

      clientIp,

      token: previousToken,
    },
  );
}

// ==========================================
// Revoke All Customer Sessions
// ==========================================

export function logoutAllWordPressSessions(
  token: string,
) {
  return wordpressAuthRequest(
    "logout-all",

    "POST",

    logoutResponseSchema,

    { token },
  );
}

// ==========================================
// Verify Customer Email
// ==========================================

export function verifyWordPressCustomerEmail(
  input: VerifyEmailInput,

  clientIp: string,

  registrationToken: string,
) {
  const parsed =
    verifyEmailSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthError("INVALID_INPUT");
  }

  return wordpressAuthRequest(
    "verify-email",

    "POST",

    verifyEmailResponseSchema,

    {
      body: parsed.data,

      clientIp,

      token: registrationToken,
    },
  );
}

// ==========================================
// Resend Verification Code
// ==========================================

export function resendWordPressVerification(
  input: ResendVerificationInput,

  clientIp: string,

  registrationToken: string,
) {
  const parsed =
    resendVerificationSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthError("INVALID_INPUT");
  }

  return wordpressAuthRequest(
    "resend-verification",

    "POST",

    resendVerificationResponseSchema,

    {
      body: parsed.data,

      clientIp,

      token: registrationToken,
    },
  );
}

// ==========================================
// Request Customer Password Reset
// ==========================================

export function requestWordPressPasswordReset(
  input: ForgotPasswordInput,

  clientIp: string,
) {
  const parsed =
    forgotPasswordSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  return wordpressAuthRequest(
    "forgot-password",

    "POST",

    forgotPasswordResponseSchema,

    {
      body: parsed.data,

      clientIp,
    },
  );
}

// ==========================================
// Reset Customer Password
// ==========================================

export function resetWordPressCustomerPassword(
  input: ResetPasswordInput,

  clientIp: string,
) {
  const parsed =
    resetPasswordSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  return wordpressAuthRequest(
    "reset-password",

    "POST",

    resetPasswordResponseSchema,

    {
      body: parsed.data,

      clientIp,
    },
  );
}

// ==========================================
// Retrieve Saved Customer Cart
// ==========================================

export function getWordPressAccountCart(
  token: string,
): Promise<AccountCartResponse> {
  return wordpressAuthRequest(
    "account/cart",

    "GET",

    accountCartResponseSchema,

    { token },
  );
}

// ==========================================
// Update Saved Customer Cart
// ==========================================

export function saveWordPressAccountCart(
  token: string,

  input: AccountCartUpdate,
): Promise<AccountCartResponse> {
  const parsed =
    accountCartUpdateSchema.safeParse(
      input,
    );

  if (!parsed.success) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  const bodyBytes =
    new TextEncoder().encode(
      JSON.stringify(parsed.data),
    ).byteLength;

  if (
    bodyBytes >
    ACCOUNT_CART_CONFIG.maximumBodyBytes
  ) {
    throw new AuthError(
      "REQUEST_TOO_LARGE",
    );
  }

  return wordpressAuthRequest(
    "account/cart",

    "POST",

    accountCartResponseSchema,

    {
      token,

      body: parsed.data,
    },
  );
}

// ==========================================
// Retrieve Cart Migration Status
// ==========================================

export function getWordPressCartMigrationStatus(
  token: string,

  input: CartMigrationStatusInput,
): Promise<CartMigrationStatusResponse> {
  const parsed =
    cartMigrationStatusInputSchema.safeParse(
      input,
    );

  if (!parsed.success) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  return wordpressAuthRequest(
    "account/cart/migration-status",

    "POST",

    cartMigrationStatusResponseSchema,

    {
      token,

      body: parsed.data,
    },
  );
}

// ==========================================
// Commit Validated Customer Cart Migration
// ==========================================

export function commitWordPressCartMigration(
  token: string,

  input: CartMigrationInput,
): Promise<CartMigrationResponse> {
  const parsed =
    cartMigrationInputSchema.safeParse(
      input,
    );

  if (!parsed.success) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  const bytes =
    new TextEncoder().encode(
      JSON.stringify(parsed.data),
    ).byteLength;

  if (
    bytes >
    ACCOUNT_CART_CONFIG.maximumBodyBytes
  ) {
    throw new AuthError(
      "REQUEST_TOO_LARGE",
    );
  }

  return wordpressAuthRequest(
    "account/cart/migrate",

    "POST",

    cartMigrationResponseSchema,

    {
      token,

      body: parsed.data,
    },
  );
}

// ==========================================
// Resolve Verified WooCommerce Cart Identity
// ==========================================

export function getWordPressCartMigrationIdentity(
  token: string,

  cartToken: string,
): Promise<CartMigrationIdentity> {
  const parsed =
    cartMigrationIdentityInputSchema.safeParse({
      cartToken,
    });

  if (!parsed.success) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  return wordpressAuthRequest(
    "account/cart/migration-identity",

    "POST",

    cartMigrationIdentityResponseSchema,

    {
      token,

      body: parsed.data,
    },
  );
}

// ==========================================
// Retrieve Customer Account Wishlist
// ==========================================

export function getWordPressAccountWishlist(
  token: string,
): Promise<AccountWishlistResponse> {
  return wordpressAuthRequest(
    "account/wishlist",

    "GET",

    accountWishlistResponseSchema,

    { token },
  );
}

// ==========================================
// Update Customer Account Wishlist
// ==========================================

export function saveWordPressAccountWishlist(
  token: string,

  input: AccountWishlistUpdate,
): Promise<AccountWishlistResponse> {
  const parsed =
    accountWishlistUpdateSchema.safeParse(
      input,
    );

  if (!parsed.success) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  return wordpressAuthRequest(
    "account/wishlist",

    "POST",

    accountWishlistResponseSchema,

    {
      token,

      body: parsed.data,
    },
  );
}
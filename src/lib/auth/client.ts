import "client-only";

import { z } from "zod";

import { AUTH_CONFIG } from "./config";

import {
  AUTH_ERRORS,
  type AuthErrorCode,
} from "./errors";

import {
  loginSchema,
  registerSchema,

  loginResponseSchema,
  registerResponseSchema,
  logoutResponseSchema,
  authSessionResponseSchema,

  verifyEmailSchema,
  verifyEmailResponseSchema,

  resendVerificationSchema,
  resendVerificationResponseSchema,

  forgotPasswordSchema,
  forgotPasswordResponseSchema,

  resetPasswordSchema,
  resetPasswordResponseSchema,

  type LoginInput,
  type RegisterInput,

  type VerifyEmailInput,
  type ResendVerificationInput,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from "./schemas";

// ==========================================
// Browser Authentication Error
// ==========================================

export class AuthClientError extends Error {
  public readonly status: number;

  public readonly code: AuthErrorCode;

  constructor(
    status: number,
    code: AuthErrorCode,
  ) {
    super(
      AUTH_ERRORS[code].message,
    );

    this.name = "AuthClientError";

    this.status = status;

    this.code = code;
  }
}

// ==========================================
// Authentication Error Validation
// ==========================================

const errorSchema = z.object({
  code: z.string(),
});

function isAuthErrorCode(
  code: string,
): code is AuthErrorCode {
  return Object.prototype.hasOwnProperty.call(
    AUTH_ERRORS,
    code,
  );
}

// ==========================================
// Allowed Browser Endpoints
// ==========================================

type AuthEndpoint =
  | "session"
  | "login"
  | "logout"
  | "logout-all"
  | "register"
  | "verify-email"
  | "resend-verification"
  | "forgot-password"
  | "reset-password";

// ==========================================
// Central Browser Authentication Client
// ==========================================

async function authRequest<
  TSchema extends z.ZodType,
>(
  endpoint: AuthEndpoint,

  method: "GET" | "POST",

  schema: TSchema,

  body?: unknown,
): Promise<z.infer<TSchema>> {
  try {
    const response =
      await fetch(
        `/api/auth/${endpoint}`,
        {
          method,

          credentials: "same-origin",

          cache: "no-store",

          redirect: "error",

          headers: {
            Accept: "application/json",

            "X-TechBazar-Auth": "1",

            ...(method === "POST"
              ? {
                  "Content-Type":
                    "application/json",
                }
              : {}),
          },

          ...(method === "POST"
            ? {
                body: JSON.stringify(
                  body ?? {},
                ),
              }
            : {}),

          signal: AbortSignal.timeout(
            AUTH_CONFIG.request.clientTimeoutMs,
          ),
        },
      );

    const payload: unknown =
      await response.json();

    if (!response.ok) {
      const parsed =
        errorSchema.safeParse(payload);

      const code =
        parsed.success &&
        isAuthErrorCode(
          parsed.data.code,
        )
          ? parsed.data.code
          : "AUTH_UNAVAILABLE";

      throw new AuthClientError(
        response.status,

        code,
      );
    }

    const parsed =
      schema.safeParse(payload);

    if (!parsed.success) {
      throw new AuthClientError(
        503,

        "AUTH_UNAVAILABLE",
      );
    }

    return parsed.data;
  } catch (error) {
    if (
      error instanceof AuthClientError
    ) {
      throw error;
    }

    if (
      error instanceof Error &&
      (
        error.name === "AbortError" ||
        error.name === "TimeoutError"
      )
    ) {
      throw new AuthClientError(
        504,

        "AUTH_TIMEOUT",
      );
    }

    throw new AuthClientError(
      503,

      "AUTH_UNAVAILABLE",
    );
  }
}

// ==========================================
// Customer Session
// ==========================================

export function getCustomerSession() {
  return authRequest(
    "session",

    "GET",

    authSessionResponseSchema,
  );
}

// ==========================================
// Customer Login
// ==========================================

export function loginCustomer(
  input: LoginInput,
) {
  const parsed =
    loginSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthClientError(
      400,

      "INVALID_INPUT",
    );
  }

  return authRequest(
    "login",

    "POST",

    loginResponseSchema,

    parsed.data,
  );
}

// ==========================================
// Customer Registration
// ==========================================

export function registerCustomer(
  input: RegisterInput,
) {
  const parsed =
    registerSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthClientError(
      400,

      "INVALID_INPUT",
    );
  }

  return authRequest(
    "register",

    "POST",

    registerResponseSchema,

    parsed.data,
  );
}

// ==========================================
// Customer Logout
// ==========================================

export function logoutCustomer() {
  return authRequest(
    "logout",

    "POST",

    logoutResponseSchema,
  );
}

// ==========================================
// Logout All Devices
// ==========================================

export function logoutAllCustomerDevices() {
  return authRequest(
    "logout-all",

    "POST",

    logoutResponseSchema,
  );
}

// ==========================================
// Verify Customer Email
// ==========================================

export function verifyCustomerEmail(
  input: VerifyEmailInput,
) {
  const parsed =
    verifyEmailSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthClientError(
      400,

      "INVALID_INPUT",
    );
  }

  return authRequest(
    "verify-email",

    "POST",

    verifyEmailResponseSchema,

    parsed.data,
  );
}

// ==========================================
// Resend Verification Code
// ==========================================

export function resendCustomerVerification(
  input: ResendVerificationInput,
) {
  const parsed =
    resendVerificationSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthClientError(
      400,

      "INVALID_INPUT",
    );
  }

  return authRequest(
    "resend-verification",

    "POST",

    resendVerificationResponseSchema,

    parsed.data,
  );
}

// ==========================================
// Request Password Reset
// ==========================================

export function forgotCustomerPassword(
  input: ForgotPasswordInput,
) {
  const parsed =
    forgotPasswordSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthClientError(
      400,

      "INVALID_INPUT",
    );
  }

  return authRequest(
    "forgot-password",

    "POST",

    forgotPasswordResponseSchema,

    parsed.data,
  );
}

// ==========================================
// Reset Customer Password
// ==========================================

export function resetCustomerPassword(
  input: ResetPasswordInput,
) {
  const parsed =
    resetPasswordSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthClientError(
      400,

      "INVALID_INPUT",
    );
  }

  return authRequest(
    "reset-password",

    "POST",

    resetPasswordResponseSchema,

    parsed.data,
  );
}
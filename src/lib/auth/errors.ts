// ==========================================
// Authentication Error Definitions
// ==========================================

export const AUTH_ERRORS = {
  INVALID_REQUEST: {
    status: 400,
    message: "Invalid authentication request.",
  },

  INVALID_INPUT: {
    status: 400,
    message: "Please check the submitted information.",
  },

  INVALID_CREDENTIALS: {
    status: 401,
    message: "Invalid email, username or password.",
  },

  AUTH_REQUIRED: {
    status: 401,
    message: "Please sign in to continue.",
  },

  SESSION_EXPIRED: {
    status: 401,
    message: "Your session has expired. Please sign in again.",
  },

  ACCOUNT_UNAVAILABLE: {
    status: 403,
    message: "This account cannot sign in through the storefront.",
  },

  EMAIL_VERIFICATION_REQUIRED: {
    status: 403,
    message: "Please verify your email address.",
  },

  INVALID_VERIFICATION_CODE: {
    status: 400,
    message: "The verification code is invalid or has expired.",
  },

  INVALID_RESET_TOKEN: {
    status: 400,
    message: "The password reset link is invalid or has expired.",
  },

  REGISTRATION_FAILED: {
    status: 400,
    message: "Unable to complete registration.",
  },

  INVALID_ORIGIN: {
    status: 403,
    message: "Invalid request origin.",
  },

  UNSUPPORTED_CONTENT_TYPE: {
    status: 415,
    message: "Unsupported request content type.",
  },

  REQUEST_TOO_LARGE: {
    status: 413,
    message: "The request is too large.",
  },

  RATE_LIMITED: {
    status: 429,
    message: "Too many requests. Please try again later.",
  },

  ACCOUNT_DATA_CONFLICT: {
    status: 409,
    message:
      "Your account data has changed. Please refresh and try again.",
  },

  ACCOUNT_CART_LIMIT_EXCEEDED: {
    status: 422,
    message:
      "The combined cart exceeds the supported cart limits.",
  },

  ACCOUNT_CART_RECONCILIATION_REQUIRED: {
    status: 409,
    message:
      "Some cart items require review before your carts can be combined.",
  },

  AUTH_UNAVAILABLE: {
    status: 503,
    message: "Authentication is temporarily unavailable.",
  },

  AUTH_TIMEOUT: {
    status: 504,
    message: "The authentication request timed out.",
  },

  ACCOUNT_WISHLIST_LIMIT_EXCEEDED: {
    status: 422,

    message:
      "Your wishlist can contain up to 100 products.",
  },
} as const;

// ==========================================
// Authentication Error Code
// ==========================================

export type AuthErrorCode =
  keyof typeof AUTH_ERRORS;

// ==========================================
// Authentication Error Class
// ==========================================

export class AuthError extends Error {
  public readonly code: AuthErrorCode;

  public readonly status: number;

  constructor(code: AuthErrorCode) {
    const definition = AUTH_ERRORS[code];

    super(definition.message);

    this.name = "AuthError";

    this.code = code;

    this.status = definition.status;
  }
}

// ==========================================
// Public Authentication Error
// ==========================================

export interface AuthErrorResponse {
  error: string;

  code: AuthErrorCode;
}
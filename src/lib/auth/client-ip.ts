import "server-only";

import { isIP } from "node:net";

import type {
  NextRequest,
} from "next/server";

import { env } from "@/config/env";

import { AuthError } from "./errors";

// ==========================================
// Resolve Trusted Client IP
// ==========================================

export function getTrustedClientIp(
  request: NextRequest,
): string {
  // ========================================
  // Local Development
  // ========================================

  if (env.APP_ENV === "development") {
    return "127.0.0.1";
  }

  // ========================================
  // Trusted Production Proxy Header
  // ========================================

  const headerName =
    process.env.TECHBAZAR_TRUSTED_IP_HEADER;

  if (
    !headerName ||
    !/^[a-zA-Z0-9-]{1,64}$/.test(headerName)
  ) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  // ========================================
  // Resolve Client IP Address
  // ========================================

  const value =
    request.headers
      .get(headerName)
      ?.trim();

  // ========================================
  // Validate IP Address
  // ========================================

  if (
    !value ||
    value.includes(",") ||
    isIP(value) === 0
  ) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  return value;
}
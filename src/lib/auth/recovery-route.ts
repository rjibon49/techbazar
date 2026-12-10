import "server-only";

import type { NextRequest } from "next/server";

import { z } from "zod";

import { AuthError } from "./errors";

import {
  validateAuthRequest,
  readAuthJsonBody,
} from "./request";

import {
  authJson,
  handleAuthError,
} from "./response";

import {
  getTrustedClientIp,
} from "./client-ip";

// ==========================================
// Recovery Feature Configuration
// ==========================================

type RecoveryFeature =
  | "verification"
  | "recovery";

interface RecoveryRouteOptions<
  TSchema extends z.ZodType,
  TResult,
> {
  feature: RecoveryFeature;

  schema: TSchema;

  status?: number;

  execute: (
    input: z.infer<TSchema>,
    clientIp: string,
  ) => Promise<TResult>;
}

// ==========================================
// Check Feature Availability
// ==========================================

function featureEnabled(
  feature: RecoveryFeature,
): boolean {
  if (feature === "verification") {
    return (
      process.env
        .TECHBAZAR_VERIFICATION_ENABLED ===
      "true"
    );
  }

  return (
    process.env
      .TECHBAZAR_RECOVERY_ENABLED ===
    "true"
  );
}

// ==========================================
// Shared Recovery Request Handler
// ==========================================

export async function handleRecoveryRequest<
  TSchema extends z.ZodType,
  TResult,
>(
  request: NextRequest,

  options: RecoveryRouteOptions<
    TSchema,
    TResult
  >,
) {
  try {
    if (
      !featureEnabled(options.feature)
    ) {
      throw new AuthError(
        "AUTH_UNAVAILABLE",
      );
    }

    // Validate same-origin mutation.

    validateAuthRequest(
      request,
      true,
    );

    // Enforce request body limits.

    const body =
      await readAuthJsonBody(request);

    const parsed =
      options.schema.safeParse(body);

    if (!parsed.success) {
      throw new AuthError(
        "INVALID_INPUT",
      );
    }

    const clientIp =
      getTrustedClientIp(request);

    const result =
      await options.execute(
        parsed.data,

        clientIp,
      );

    return authJson(
      result,

      options.status ?? 200,
    );
  } catch (error) {
    return handleAuthError(error);
  }
}
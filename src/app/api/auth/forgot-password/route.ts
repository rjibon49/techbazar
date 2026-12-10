import type {
  NextRequest,
} from "next/server";

import {
  forgotPasswordSchema,
} from "@/lib/auth/schemas";

import {
  requestWordPressPasswordReset,
} from "@/lib/auth/wordpress";

import {
  handleRecoveryRequest,
} from "@/lib/auth/recovery-route";

// ==========================================
// Request Password Reset
// ==========================================

export async function POST(
  request: NextRequest,
) {
  return handleRecoveryRequest(
    request,

    {
      feature: "recovery",

      schema: forgotPasswordSchema,

      status: 202,

      execute: requestWordPressPasswordReset,
    },
  );
}
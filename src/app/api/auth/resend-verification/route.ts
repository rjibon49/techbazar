import type {
  NextRequest,
} from "next/server";

import {
  resendVerificationSchema,
} from "@/lib/auth/schemas";

import {
  resendWordPressVerification,
} from "@/lib/auth/wordpress";

import {
  handleRecoveryRequest,
} from "@/lib/auth/recovery-route";

// ==========================================
// Resend Email Verification Code
// ==========================================

export async function POST(
  request: NextRequest,
) {
  return handleRecoveryRequest(
    request,

    {
      feature: "verification",

      schema: resendVerificationSchema,

      status: 202,

      execute: resendWordPressVerification,
    },
  );
}
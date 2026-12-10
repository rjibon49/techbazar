import type {
  NextRequest,
} from "next/server";

import {
  verifyEmailSchema,
} from "@/lib/auth/schemas";

import {
  verifyWordPressCustomerEmail,
} from "@/lib/auth/wordpress";

import {
  handleRecoveryRequest,
} from "@/lib/auth/recovery-route";

// ==========================================
// Verify Customer Email
// ==========================================

export async function POST(
  request: NextRequest,
) {
  return handleRecoveryRequest(
    request,
    {
      feature: "verification",

      schema: verifyEmailSchema,

      status: 200,

      execute: verifyWordPressCustomerEmail,
    },
  );
}
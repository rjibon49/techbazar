import type {
  NextRequest,
} from "next/server";

import {
  resetPasswordSchema,
} from "@/lib/auth/schemas";

import {
  resetWordPressCustomerPassword,
} from "@/lib/auth/wordpress";

import {
  handleRecoveryRequest,
} from "@/lib/auth/recovery-route";

// ==========================================
// Reset Customer Password
// ==========================================

export async function POST(
  request: NextRequest,
) {
  return handleRecoveryRequest(
    request,

    {
      feature: "recovery",

      schema: resetPasswordSchema,

      status: 200,

      execute: resetWordPressCustomerPassword,
    },
  );
}
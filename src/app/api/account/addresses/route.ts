import type { NextRequest } from "next/server";

import {
  validateAuthRequest,
  readAuthJsonBody,
} from "@/lib/auth/request";

import {
  authJson,
  handleAuthError,
} from "@/lib/auth/response";

import {
  AuthError,
} from "@/lib/auth/errors";

import {
  getCustomerAddresses,
  saveCustomerAddresses,
} from "@/lib/checkout/address-gateway";

import {
  saveCustomerAddressesSchema,
} from "@/lib/checkout/address-schemas";

// ==========================================
// GET — Retrieve Saved Addresses
// ==========================================

export async function GET(
  request: NextRequest,
) {

  try {

    validateAuthRequest(
      request,
    );

    const addresses =
      await getCustomerAddresses(
        request,
      );

    return authJson(
      addresses,
    );

  } catch (error) {

    return handleAuthError(
      error,
    );
  }
}

// ==========================================
// POST — Save Permanent Addresses
// ==========================================

export async function POST(
  request: NextRequest,
) {

  try {

    validateAuthRequest(
      request,
      true,
    );

    const body =
      await readAuthJsonBody(
        request,
      );

    const parsed =
      saveCustomerAddressesSchema.safeParse(
        body,
      );

    if (!parsed.success) {

      throw new AuthError(
        "INVALID_INPUT",
      );
    }

    const addresses =
      await saveCustomerAddresses(
        request,
        parsed.data,
      );

    return authJson(
      addresses,
    );

  } catch (error) {

    return handleAuthError(
      error,
    );
  }
}
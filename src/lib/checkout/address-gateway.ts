import "server-only";

import type { NextRequest } from "next/server";

import { env } from "@/config/env";

import { AuthError } from "@/lib/auth/errors";

import {
  requireCustomerCartOwner,
} from "@/lib/cart/account-owner";

import {
  customerAddressesSchema,
  saveCustomerAddressesSchema,

  type CustomerAddresses,
  type SaveCustomerAddresses,
} from "./address-schemas";

// ==========================================
// Feature Availability
// ==========================================

function assertAddressServiceEnabled(): void {

  if (
    process.env.NODE_ENV !== "development" ||
    env.APP_ENV !== "development" ||
    process.env.TECHBAZAR_CUSTOMER_ADDRESSES_ENABLED !== "true"
  ) {

    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }
}

// ==========================================
// Service Credentials
// ==========================================

function getServiceSecret(): string {

  const secret =
    process.env.TECHBAZAR_AUTH_SERVICE_SECRET;

  if (
    !secret ||
    !/^[a-f0-9]{64}$/.test(secret)
  ) {

    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  return secret;
}

// ==========================================
// Customer Address Transport
// ==========================================

async function requestCustomerAddresses(
  request: NextRequest,
  input?: SaveCustomerAddresses,
): Promise<CustomerAddresses> {

  assertAddressServiceEnabled();

  const owner =
    await requireCustomerCartOwner(
      request,
    );

  const base =
    env.WORDPRESS_URL.replace(
      /\/+$/,
      "",
    );

  const url = new URL(
    `${base}/wp-json/techbazar/v1/auth/account/addresses`,
  );

  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password
  ) {

    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  let body: string | undefined;

  if (input) {

    const parsed =
      saveCustomerAddressesSchema.safeParse(
        input,
      );

    if (!parsed.success) {

      throw new AuthError(
        "INVALID_INPUT",
      );
    }

    body = JSON.stringify(
      parsed.data,
    );

    if (
      Buffer.byteLength(
        body,
        "utf8",
      ) > 16384
    ) {

      throw new AuthError(
        "INVALID_INPUT",
      );
    }
  }

  try {

    const response = await fetch(
      url,
      {
        method:
          body ? "POST" : "GET",

        credentials: "omit",

        cache: "no-store",

        redirect: "error",

        headers: {

          Accept:
            "application/json",

          "X-TechBazar-Auth-Key":
            getServiceSecret(),

          "X-TechBazar-Session":
            owner.authToken,

          ...(body
            ? {
                "Content-Type":
                  "application/json",
              }
            : {}),
        },

        ...(body
          ? { body }
          : {}),

        signal:
          AbortSignal.timeout(15000),
      },
    );

    if (response.status === 401) {

      throw new AuthError(
        "SESSION_EXPIRED",
      );
    }

    if (
      response.status === 400 ||
      response.status === 422
    ) {

      throw new AuthError(
        "INVALID_INPUT",
      );
    }

    if (!response.ok) {

      throw new AuthError(
        "AUTH_UNAVAILABLE",
      );
    }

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

    const parsed =
      customerAddressesSchema.safeParse(
        payload,
      );

    if (
      !parsed.success ||
      parsed.data.ownerId !==
        owner.customer.id
    ) {

      throw new AuthError(
        "AUTH_UNAVAILABLE",
      );
    }

    const currentOwner =
      await requireCustomerCartOwner(
        request,
      );

    if (
      currentOwner.customer.id !==
        owner.customer.id ||
      currentOwner.authToken !==
        owner.authToken
    ) {

      throw new AuthError(
        "SESSION_EXPIRED",
      );
    }

    return parsed.data;

  } catch (error) {

    if (error instanceof AuthError) {

      throw error;
    }

    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }
}

// ==========================================
// GET — Saved Addresses
// ==========================================

export function getCustomerAddresses(
  request: NextRequest,
) {

  return requestCustomerAddresses(
    request,
  );
}

// ==========================================
// POST — Save Permanent Addresses
// ==========================================

export function saveCustomerAddresses(
  request: NextRequest,
  input: SaveCustomerAddresses,
) {

  return requestCustomerAddresses(
    request,
    input,
  );
}
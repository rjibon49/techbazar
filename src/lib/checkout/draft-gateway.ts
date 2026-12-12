import "server-only";

import type {
  NextRequest,
} from "next/server";

import { env } from "@/config/env";

import { AuthError } from "@/lib/auth/errors";

import {
  requireCustomerCartOwner,
} from "@/lib/cart/account-owner";

import {
  CheckoutGatewayError,
} from "./gateway";

import {
  checkoutDraftResponseSchema,
  saveCheckoutDraftSchema,
  type SaveCheckoutDraft,
} from "./draft-schemas";

// ==========================================
// Feature Availability
// ==========================================

function assertDraftEnabled(): void {

  if (
    process.env.NODE_ENV !== "development" ||
    env.APP_ENV !== "development" ||
    process.env.TECHBAZAR_CHECKOUT_DRAFT_ENABLED !== "true"
  ) {

    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }
}

// ==========================================
// Private Service Credentials
// ==========================================

function serviceSecret(): string {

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
// WordPress Checkout Draft Transport
// ==========================================

export async function requestCheckoutDraft(
  request: NextRequest,
  input?: SaveCheckoutDraft,
) {

  assertDraftEnabled();

  const owner =
    await requireCustomerCartOwner(request);

  const base =
    env.WORDPRESS_URL.replace(/\/+$/, "");

  const url = new URL(
    `${base}/wp-json/techbazar/v1/auth/account/checkout-draft`,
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

  const body = input
    ? JSON.stringify(
        saveCheckoutDraftSchema.parse(input),
      )
    : undefined;

  if (
    body &&
    Buffer.byteLength(body, "utf8") > 16384
  ) {

    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  const response = await fetch(url, {

    method: body ? "POST" : "GET",

    credentials: "omit",

    cache: "no-store",

    redirect: "error",

    headers: {
      Accept: "application/json",

      "X-TechBazar-Auth-Key":
        serviceSecret(),

      "X-TechBazar-Session":
        owner.authToken,

      ...(body
        ? {
            "Content-Type": "application/json",
          }
        : {}),
    },

    ...(body ? { body } : {}),

    signal: AbortSignal.timeout(15000),

  });

  if (response.status === 401) {

    throw new AuthError(
      "SESSION_EXPIRED",
    );
  }

  if (response.status === 409) {

    throw new CheckoutGatewayError(
      "CHECKOUT_DRAFT_CONFLICT",
      409,
      "Checkout information changed on another device. Refresh before saving.",
    );
  }

  if (!response.ok) {

    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  const payload: unknown =
    await response.json();

  const parsed =
    checkoutDraftResponseSchema.safeParse(
      payload,
    );

  if (
    !parsed.success ||
    parsed.data.ownerId !== owner.customer.id
  ) {

    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  const currentOwner =
    await requireCustomerCartOwner(request);

  if (
    currentOwner.customer.id !==
      owner.customer.id ||
    currentOwner.authToken !== owner.authToken
  ) {

    throw new AuthError(
      "SESSION_EXPIRED",
    );
  }

  return parsed.data;
}
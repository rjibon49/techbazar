import "client-only";

import {
  customerAddressesSchema,
  saveCustomerAddressesSchema,

  type CustomerAddresses,
  type SaveCustomerAddresses,
} from "./address-schemas";

import {
  CheckoutClientError,
} from "./client";

// ==========================================
// Customer Address Request
// ==========================================

async function requestAddresses(
  expectedOwnerId: number,
  input?: SaveCustomerAddresses,
  signal?: AbortSignal,
): Promise<CustomerAddresses> {

  const timeout =
    AbortSignal.timeout(45000);

  const requestSignal = signal
    ? AbortSignal.any([
        signal,
        timeout,
      ])
    : timeout;

  const body = input
    ? JSON.stringify(
        saveCustomerAddressesSchema.parse(
          input,
        ),
      )
    : undefined;

  const response = await fetch(
    "/api/account/addresses",
    {
      method:
        body ? "POST" : "GET",

      credentials:
        "same-origin",

      cache:
        "no-store",

      redirect:
        "error",

      headers: {

        Accept:
          "application/json",

        "X-TechBazar-Auth":
          "1",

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
        requestSignal,
    },
  );

  const payload: unknown =
    await response.json();

  if (!response.ok) {

    const error =
      typeof payload === "object" &&
      payload !== null
        ? payload as Record<string, unknown>
        : {};

    throw new CheckoutClientError(

      typeof error.error === "string"
        ? error.error
        : "Customer address request failed.",

      response.status,

      typeof error.code === "string"
        ? error.code
        : "CUSTOMER_ADDRESS_FAILED",
    );
  }

  const parsed =
    customerAddressesSchema.safeParse(
      payload,
    );

  if (
    !parsed.success ||
    parsed.data.ownerId !==
      expectedOwnerId
  ) {

    throw new CheckoutClientError(
      "Customer address ownership could not be verified.",
      409,
      "CHECKOUT_OWNER_MISMATCH",
    );
  }

  return parsed.data;
}

// ==========================================
// Retrieve Saved Addresses
// ==========================================

export function fetchCustomerAddresses(
  ownerId: number,
  signal?: AbortSignal,
) {

  return requestAddresses(
    ownerId,
    undefined,
    signal,
  );
}

// ==========================================
// Save Permanent Addresses
// ==========================================

export function persistCustomerAddresses(
  ownerId: number,
  input: SaveCustomerAddresses,
  signal?: AbortSignal,
) {

  return requestAddresses(
    ownerId,
    input,
    signal,
  );
}
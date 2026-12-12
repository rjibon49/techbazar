import type {
  Customer,
} from "@/lib/auth/schemas";

import type {
  ShippingAddress,
} from "./schemas";

import type {
  CustomerAddresses,
  SavedShippingAddress,
} from "./address-schemas";

import {
  isValidBangladeshDistrict,
} from "./districts";

// ==========================================
// Address Prefill Result
// ==========================================

export interface CheckoutAddressPrefill {
  email: string;

  phone: string;

  billing: ShippingAddress;

  shipping: ShippingAddress;

  separateShipping: boolean;
}

// ==========================================
// Empty Checkout Address
// ==========================================

export function createCheckoutAddress(
  customer: Customer | null,
): ShippingAddress {

  return {
    first_name:
      customer?.firstName ?? "",

    last_name:
      customer?.lastName ?? "",

    company: "",

    address_1: "",

    address_2: "",

    city: "",

    state: "",

    postcode: "",

    country: "BD",
  };
}

// ==========================================
// Normalize Saved Address
// ==========================================

function normalizeSavedAddress(
  saved: SavedShippingAddress,
  fallback: ShippingAddress,
): ShippingAddress {

  if (
    saved.country &&
    saved.country !== "BD"
  ) {

    return fallback;
  }

  return {

    first_name:
      saved.first_name.trim() ||
      fallback.first_name,

    last_name:
      saved.last_name.trim() ||
      fallback.last_name,

    company:
      saved.company.trim(),

    address_1:
      saved.address_1.trim(),

    address_2:
      saved.address_2.trim(),

    city:
      saved.city.trim(),

    state:
      isValidBangladeshDistrict(
        saved.state,
      )
        ? saved.state
        : "",

    postcode:
      saved.postcode.trim(),

    country:
      "BD",
  };
}

// ==========================================
// Compare Address Fields
// ==========================================

function addressesMatch(
  first: ShippingAddress,
  second: ShippingAddress,
): boolean {

  return (
    first.first_name === second.first_name &&
    first.last_name === second.last_name &&
    first.company === second.company &&
    first.address_1 === second.address_1 &&
    first.address_2 === second.address_2 &&
    first.city === second.city &&
    first.state === second.state &&
    first.postcode === second.postcode &&
    first.country === second.country
  );
}

// ==========================================
// Normalize Mobile Number
// ==========================================

function normalizePhone(
  value: string,
): string {

  const normalized =
    value
      .trim()
      .replace(/[\s()-]/g, "");

  return /^(?:\+880|880|0)1[3-9][0-9]{8}$/.test(
    normalized,
  )
    ? normalized
    : "";
}

// ==========================================
// Build Checkout Prefill
// ==========================================

export function buildCheckoutAddressPrefill(
  customer: Customer,
  addresses: CustomerAddresses,
): CheckoutAddressPrefill {

  if (
    addresses.ownerId !== customer.id
  ) {

    throw new Error(
      "Customer address ownership mismatch.",
    );
  }

  const fallback =
    createCheckoutAddress(
      customer,
    );

  const billing =
    normalizeSavedAddress(
      addresses.billing_address,
      fallback,
    );

  const savedShipping =
    normalizeSavedAddress(
      addresses.shipping_address,
      fallback,
    );

  const hasSavedShipping =
    Boolean(
      savedShipping.address_1,
    );

  const shipping = hasSavedShipping
    ? savedShipping
    : { ...billing };

  const separateShipping =
    hasSavedShipping &&
    !addressesMatch(
      billing,
      shipping,
    );

  return {

    email:
      addresses.billing_address.email.trim() ||
      customer.email,

    phone:
      normalizePhone(
        addresses.billing_address.phone,
      ),

    billing,

    shipping,

    separateShipping,
  };
}
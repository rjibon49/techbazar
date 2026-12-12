// ==========================================
// Checkout Frontend Configuration
// ==========================================

export const CHECKOUT_UI_ENABLED =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_CHECKOUT_ENABLED === "true";

export const CHECKOUT_CONFIG = {
  country: "BD",

  countryName: "Bangladesh",

  termsUrl:
    process.env.NEXT_PUBLIC_AUTH_TERMS_URL ?? "",

  maximumNotesLength: 1000,
} as const;
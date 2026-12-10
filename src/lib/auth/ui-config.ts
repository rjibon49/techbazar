// ==========================================
// Customer Authentication UI Configuration
// ==========================================

export const AUTH_UI_CONFIG = {
  loginEnabled:
    process.env.NEXT_PUBLIC_AUTH_LOGIN_ENABLED ===
    "true",

  registrationEnabled:
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_AUTH_REGISTRATION_ENABLED ===
      "true",

  verificationEnabled:
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_AUTH_VERIFICATION_ENABLED ===
      "true",

  recoveryEnabled:
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_AUTH_RECOVERY_ENABLED ===
      "true",

  termsUrl:
    process.env.NEXT_PUBLIC_AUTH_TERMS_URL ?? "",
} as const;
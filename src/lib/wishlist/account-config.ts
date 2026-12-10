// ==========================================
// Account Wishlist Storefront Configuration
// ==========================================

export const ACCOUNT_WISHLIST_UI_ENABLED =
  process.env.NODE_ENV === "development" &&

  process.env
    .NEXT_PUBLIC_ACCOUNT_WISHLIST_UI_ENABLED ===
      "true";
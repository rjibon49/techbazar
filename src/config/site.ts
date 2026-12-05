export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "TechBazar",

  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000",

  description:
    "Shop electronics, gadgets, computer accessories and technology products at TechBazar.",

  locale: "en-BD",

  currency: "BDT",

  currencySymbol: "৳",

  country: "BD",

  pagination: {
    productsPerPage: 24,
    relatedProducts: 8,
    searchResults: 20,
  },

  routes: {
    home: "/",
    shop: "/shop",
    cart: "/cart",
    checkout: "/checkout",
    account: "/account",
    wishlist: "/wishlist",
    search: "/search",
  },
} as const;
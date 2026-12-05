# System architecture

TechBazar is a headless WooCommerce storefront. Next.js App Router, TypeScript, Tailwind CSS v4, Zod and Zustand form the frontend; WordPress, WooCommerce and the TechBazar Headless Connector (v1.5.0 baseline) provide catalog, configuration, inventory and commerce data. Dakpion maintains the project. No separate frontend database is established.

## Layers and directories

| Layer | Location | Responsibility |
|---|---|---|
| Routing | `src/app/` | Storefront pages, metadata, API handlers |
| UI | `src/components/` | Shared layout, product, cart, wishlist and UI components |
| Catalog | `src/lib/woocommerce/` | Validated Store API and authenticated REST services |
| CMS | `src/lib/wordpress/` | Settings, menus, banners, homepage, footer |
| Domain services | `src/lib/shop/`, `src/lib/homepage/`, `src/lib/product-details/` | Listing, filter, homepage and product normalization |
| Commerce | `src/lib/cart/`, `src/lib/wishlist/` | Session, mutations, storage, validation and catalog lookup |
| State | `src/stores/` | UI drawer state, Cart and Wishlist stores |
| Security and cache | `src/lib/security/`, `src/lib/cache/` | Webhook verification and cache invalidation |
| Configuration | `src/config/`, `src/types/` | Environment and shared contracts |
| Plugin | `wordpress-plugin/techbazar-headless-connector/` | WordPress PHP plugin, admin and REST API |

## Environment and source of truth

Configure `APP_ENV`, `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_SITE_URL`, `WORDPRESS_URL`, `WOOCOMMERCE_CONSUMER_KEY`, `WOOCOMMERCE_CONSUMER_SECRET`, `ENABLE_SEARCH_INDEXING` and `TECHBAZAR_WEBHOOK_SECRET`. The frontend canonical origin is `NEXT_PUBLIC_SITE_URL` (the SEO layer may expose it as SITE_URL). WordPress webhook constants: `TBHC_WEBHOOK_ENABLED`, `TBHC_WEBHOOK_URL`, `TBHC_WEBHOOK_SECRET`. Use `.env.local` or deployment secrets, never committed values. API credentials remain server-only.

The current backend uses the main domain. Before frontend cutover, configure a distinct HTTPS CMS origin to prevent request loops; retain storefront URLs and canonical origin.

## Catalog and storefront

- Header/footer and homepage use connector settings and independent section loading. Native WordPress navigation has priority; WooCommerce categories provide fallback.
- `/shop`, `/product-category/[...slug]` and `/product-brand/[slug]` share validated ShopQuery, listing, toolbar, pagination, filter form and collection data. URL state represents applied filters; local state represents unapplied selections. Fixed category/brand scope is enforced separately.
- `/product/[slug]` validates exact slug, retrieves normalized ProductDetails and selects standard or variable presentation. Gallery, pricing, inventory, quantity, specifications, sanitized HTML, reviews and recommendations reuse shared product utilities. Relationships use server-side REST IDs and bounded Store API batch reads.
- Metadata and JSON-LD derive from the same validated public data. See [archive SEO](seo/shop-archive-seo.md) and [product SEO](seo/product-details-seo.md).

## Commerce state

```text
Product Details / Cart Drawer / Cart Page / Wishlist
    -> Zustand cart-store
    -> Next.js /api/cart (input validation, private response)
    -> HttpOnly Cart Token -> WooCommerce Store API
    <- validated cart, items, coupons, totals, cross-sells
```

WooCommerce owns prices, stock, quantity restrictions and totals. Cart Token is not returned to browser JavaScript; cookie lifetime is 48 hours, SameSite=Lax, Secure outside development. Session initialization and mutation guard coordinate operations within one tab. Conflicts and expiry require reconciliation, not automatic mutation replay. No cart persistence in localStorage.

```text
WishlistButton -> wishlist-store -> localStorage (version 1)
WishlistInitializer -> hydration / storage events / visibility changes
Wishlist Page or Drawer -> /api/wishlist/products -> public Store API
    -> current product data -> existing cart-store for eligible simple products
```

Wishlist stores at most 100 unique parent products without prices or stock. Catalog requests use bounded batches of 25. Guest preferences are browser-local; account sync and transactional multi-tab conflict handling are deferred.

## Cache and invalidation

| Resource | Stale / revalidate / expire (seconds) |
|---|---|
| Products, homepage | 60 / 300 / 600 |
| Categories | 300 / 1800 / 3600 |
| Settings, menus, footer | 300 / 3600 / 7200 |
| Banners | 30 / 60 / 120 |

Cache prefix: `techbazar:`. Footer depends on settings and menu tags. React request memoization is separate from persistent Next.js caching. WordPress LiteSpeed REST caching should remain disabled or explicitly controlled; exclude `^/wp-json/techbazar/v1/` and `^/wp-json/wc/`. Do not cache cart, checkout, auth, account or personalized responses in Cloudflare, shared caches or service workers. Signed webhook delivery, durable replay protection, production freshness and rate limiting are release gates.

## Engineering boundaries

Validate request inputs and upstream responses; use safe URL normalization and HTML sanitization. Avoid sharing tokens or raw backend errors. Keep existing dependencies and design system; avoid unrelated refactors. Checkout, customer authentication, order management, distributed coordination and production deployment remain subsequent phases.

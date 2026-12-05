# API reference

WordPress base: `WORDPRESS_URL/wp-json/`. Public Store API reads use no administrative credentials; authenticated REST reads stay server-side. Frontend API routes use the storefront origin.

## WooCommerce catalog

| Endpoint (GET) | Purpose |
|---|---|
| `wc/store/v1/products` | Product collection; supports page, per_page, search, slug, category, include, featured, on_sale, catalog_visibility, order, orderby and supported filters |
| `wc/store/v1/products/{id}` | Individual product |
| `wc/store/v1/products/categories` | Category hierarchy; parent, hide_empty, pagination |
| `wc/store/v1/products/brands` | Native brand collection |
| `wc/store/v1/products/brands/{slug}` | Brand lookup |
| `wc/store/v1/products/collection-data` | Price, stock, brand and attribute aggregate data |
| `wc/store/v1/products/attributes` | Global attribute definitions |
| `wc/store/v1/products/attributes/{id}/terms` | Attribute terms |
| `wc/store/v1/products/reviews` | Product review list |
| `wc/v3/products` | Server-only authenticated catalog reads |
| `wc/v3/products/{id}` | Server-only product relationships |

Pagination metadata uses X-WP-Total and X-WP-TotalPages where available. Prices are strings in currency minor units; use currency metadata for formatting. Product services return validated data, not raw arbitrary upstream responses.

## WordPress connector (GET)

| Endpoint | Payload / purpose |
|---|---|
| `techbazar/v1/health` | Status and service |
| `techbazar/v1/settings` | Branding, contact, social and announcement |
| `techbazar/v1/menus` | Seven configured menu arrays |
| `techbazar/v1/menus/{location}` | Location and nested items |
| `techbazar/v1/banners` | Count, items; optional position and category_id |
| `techbazar/v1/homepage` | schema_version, count, ordered sections, query and columns |
| `techbazar/v1/footer` | schema_version, enabled, branding, appearance, columns, contact, social, newsletter, trust_badges, payment_methods and copyright |

## Next.js health, search and cache

| Method / path | Contract |
|---|---|
| GET `/api/health` | Liveness |
| GET `/api/health/woocommerce` | Development connectivity diagnostics |
| GET `/api/health/connector` | Development connector/schema diagnostics |
| GET `/api/search?q={query}` | Public product and category suggestions; 2–120 characters, no-store; 200/400/429/503 |
| POST `/api/revalidate` | Authenticated signed webhook |

Search defaults: 350 ms debounce, six product and four category suggestions, 24 results/page, maximum page 1000; initial global rate limit 120 requests/minute. Distributed limits are a production requirement.

Webhook JSON: `event`, `source` (`techbazar-headless-connector`), optional `object_id`. Headers: `X-TBHC-Signature`, `X-TBHC-Timestamp`, `X-TBHC-Event-ID`. Sign timestamp.eventId.rawBody with HMAC-SHA256. Events: product.updated, product.deleted, stock.updated, category.updated, brand.updated, settings.updated, menus.updated, banners.updated, homepage.updated, footer.updated, cache.purge_all.

## Shop and product routes

| Route | Data behavior |
|---|---|
| `/shop` | Default page 1, 24 products, date descending, catalog visibility |
| `/product-category/[...slug]` | Validated hierarchy and fixed category scope |
| `/product-brand/[slug]` | Validated native brand and fixed brand scope |
| `/product/[slug]` | Exact slug match; page=1, per_page=1, catalog_visibility=visible |

Shop parameters: `page` (1–500), `per_page` (12, 24, 36, 48), `sort`, `min_price`, `max_price`, `brand`, `stock`, `on_sale`, `attr_pa_*`. Sort: latest, oldest, price_asc, price_desc, popularity, rating, name_asc, name_desc. Price limits are minor units; filter scope cannot override a fixed archive. See [archive SEO](seo/shop-archive-seo.md).

Services include `getShopProducts`, `getShopRequestProducts`, `getValidatedShopQuery`, `getShopFilterData`, `getCollectionAwareFilters`, `getCategoryArchive`, `getBrandArchive`, `getProductDetails`. Archive/product result states include ready, not_found and unavailable.

## Cart API (Phase 10)

All calls require `X-TechBazar-Cart: 1`; mutations require JSON, same-origin Origin and an initialized cookie session. Cross-origin Fetch Metadata is rejected. Response is private/no-store. Maximum JSON body 32 KB. The server forwards Cart Token to WooCommerce, not to client JSON.

| Method | Frontend path | JSON body | Upstream (Store API) |
|---|---|---|---|
| GET | `/api/cart` | — | GET `/cart` |
| POST | `/api/cart` | `{id, quantity, variation?}` | POST `/cart/add-item` |
| PATCH | `/api/cart` | `{key, quantity}` | POST `/cart/update-item` |
| DELETE | `/api/cart` | `{key}` | POST `/cart/remove-item` |
| POST | `/api/cart?action=apply-coupon` | `{code}` | POST `/cart/apply-coupon` |
| DELETE | `/api/cart?action=remove-coupon` | `{code}` | POST `/cart/remove-coupon` |

`id` is a positive safe integer; quantity 1–9999; `variation` is an optional array of `{attribute,value}` (up to 30); item key is a validated nonempty string up to 200 characters; coupon code is 1–200 characters without control characters. WooCommerce enforces actual product-specific and coupon restrictions. The client cannot submit prices or discounts.

Success: HTTP 200, `{cart}`. Cart fields: items, items_count, totals, coupons, needs_payment, needs_shipping, has_calculated_shipping, errors, cross_sells. Items include prices, totals, quantity_limits, images, variation and stock-related flags. `total_shipping` and `total_shipping_tax` may be null. Cross-sells are independently validated and capped at six.

Errors return `{error, code, cart?}`. Common statuses: 400 invalid input/action, 403 request rejected, 409 session required/expired or conflict, 413 request too large, 415 unsupported content type, 429 rate limit, 503 upstream unavailable and 504 timeout. WooCommerce may also supply 404/422 for expected failures. Conflicts may include the latest validated cart. Do not automatically replay failed mutations.

## Wishlist catalog API (Phase 10)

`GET /api/wishlist/products?ids=123,456` with `X-TechBazar-Wishlist: 1` and same-origin Fetch Metadata. IDs are deduplicated positive safe integers (1–100; query up to 2,000 characters). Requests are batched in groups of 25 against the public products endpoint using `include` and `per_page`.

Success: `{products, unavailableIds}`; products are validated and ordered by requested IDs, protected products excluded. Errors: 400 invalid IDs, 403 invalid request, 503 catalog unavailable. No credentials, cart cookie or private customer records are forwarded upstream. Response is private/no-store. Saved items persist locally even if lookup fails. Dedicated distributed rate limiting remains a release gate.

Wishlist itself has no server mutation endpoint in Phase 10. It uses a versioned browser-local storage envelope. Account synchronization is deferred.

# Development roadmap

Updated: 2026-12-05. Implementation acceptance and production release approval are separate. Phases 1–9 reflect the supplied records and progression; Phase 10.1–10.8 are owner-accepted in the current conversation. Phase 10.9 consolidates documentation and defines release gates. No new application changes are claimed for 10.9.

| Phase | Module | Status |
|---|---|---|
| 1–3 | Initialization, foundation and WooCommerce | Implemented |
| 4.1–4.8 | WordPress plugin and connector | Implemented |
| 5.1–5.4 | Design and reusable UI | Implemented |
| 6.1–6.7 | Header, search, navigation, footer | Implemented |
| 7.1–7.8 | Dynamic homepage | Implemented |
| 8.1–8.9 | Shop, categories, brands and filters | Implemented |
| 9.1–9.9 | Product details, variations, reviews, recommendations and SEO | Owner accepted |
| 10.1–10.8 | Cart and guest Wishlist | Owner accepted |
| 10.9 | Final integration and documentation | Documentation complete; release verification pending |
| 11 | Customer authentication | Next |
| 12 | Checkout, shipping and payment | Planned |
| 13 | Customer dashboard | Planned |
| 14 | SEO, security and performance | Planned |
| 15 | CI/CD and deployment | Planned |

## Phase 10 milestones

- [x] [10.1 — Cart API and Session Foundation](phases/10-01-cart-api-session.md)
- [x] [10.2 — Cart Store and Mutations](phases/10-02-cart-store-mutations.md)
- [x] [10.3 — Product Add to Cart Integration](phases/10-03-product-add-to-cart.md)
- [x] [10.4 — Cart Drawer and Header Integration](phases/10-04-cart-drawer-header.md)
- [x] [10.5 — Shopping Cart Page](phases/10-05-shopping-cart-page.md)
- [x] [10.6 — Coupons and Cart Cross-sells](phases/10-06-coupons-cross-sells.md)
- [x] [10.7 — Wishlist Foundation](phases/10-07-wishlist-foundation.md)
- [x] [10.8 — Wishlist Page and UI Integration](phases/10-08-wishlist-page-ui.md)
- [x] [10.9 — Final integration and documentation](phases/10-09-final-integration.md) (documentation deliverable only)
- [ ] Final local build, regression, session isolation and release approval

## Deferred scope and release gates

- Phase 11: authenticated sessions and account-linked guest data migration policy.
- Phase 12: delivery address, shipping methods, taxes, checkout validation, payment, order idempotency and gateway verification. Checkout stays disabled until implemented.
- Phase 13: account dashboard, orders and related customer features. Guest wishlist is not cross-device.
- Phase 14: production rate limiting, security review, multi-tab/cart concurrency, sitemap and SEO monitoring, measured performance and accessibility, grouped/external purchase flows and review submission if approved.
- Phase 15: isolated CMS/frontend origins, CI/CD, secrets, backups, rollback, distributed webhook replay protection, observability and cache verification.

See [release checklist](testing-deployment.md) and [Cart/Wishlist QA](testing/cart-wishlist-final-qa.md). Full phase index: [README](README.md).

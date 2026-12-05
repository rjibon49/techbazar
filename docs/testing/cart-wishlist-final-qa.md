# Phase 10 — Cart and wishlist release QA

Owner accepted implementation through Phase 10.8. Current repository build and live regression have not been independently inspected. Run this checklist in a staging/local production-style environment and record the commit, date, environment, observed result and evidence for failures or passes. Do not use live coupons or customer accounts without authorization.

| Area | Acceptance requirement |
|---|---|
| Cart session | GET initializes; token remains HttpOnly; repeat requests restore cookie session; two independent browser profiles cannot see each other's cart. |
| Mutations | Add simple/variation, update and remove items; quantity steps, min/max, sold individually, stock and backorders enforced by WooCommerce. |
| Validation | Reject invalid IDs, keys, negative/fractional quantities, injected price fields, invalid actions, oversized bodies and cross-origin mutations. |
| Reconciliation | Expired token, 409 conflict, timeout and network failure preserve safe feedback; no automatic replay or duplicate add. |
| Totals | Item, discount, tax, fee, shipping and total match WooCommerce; null shipping remains distinct from free shipping. |
| UI | Cart drawer opens on successful product Add to Cart, header count and page remain synchronized, product links work, empty/loading/error states accessible. |
| Coupons | Valid, invalid, expired, duplicate, minimum-spend and usage-limit cases; remove and multiple coupons; total updates and refresh persistence. |
| Cross-sells | Configured products appear; absent/malformed cross-sells do not break cart; no duplicate/invalid products; simple quick add and variable navigation work. |
| Wishlist storage | Hydration, deduplication, 100-item cap, persistence, invalid/corrupt data, unavailable storage, cross-tab changes and explicit clear. |
| Wishlist UI | Cards and product pages show consistent active heart; parent variable saved; counts/drawer/page synchronized; remove and clear confirmation. |
| Live catalog | Batch lookup, deleted/protected/out-of-stock items, price/stock changes, network failure, retry and simple quick add use validated data. |
| Security/cache | Private no-store cart responses; no token in JSON/logs; no shared/CDN cart cache; test Origin/Fetch Metadata; ensure image URL and public product validation. |
| Regression | Homepage, search, filters, galleries, reviews, recommendations, navigation and mobile header remain functional. |
| Release | TypeScript, ESLint, production build, accessibility and responsive tests, dependency review; checkout remains disabled; noindex cart/wishlist. |

## Remaining engineering review (not observed defects)

- Inspect latest source for server/client import boundaries, current store schema, coupon errors and actual WooCommerce cross_sells support.
- Verify live product lookup uses the intended public catalog schema; review transport reuse and distributed rate limiting before production. Same-tab mutation guard does not serialize multiple tabs or server instances.
- Guest Wishlist is browser-local and concurrent writes may be last-write-wins. Account merge and cross-device persistence are later features.
- Confirm no temporary `wishlist-test` route or test products remain; review mobile overflow and product review cleanup warning in current source. Do not change review cancellation logic without testing.

## Safe promotion after QA

```cmd
cd /d D:\daktech\techbazar
git status --short
git branch --show-current
npx tsc --noEmit
npm run lint
npm run build
```

Stage only reviewed changes, commit and push `development`. Merge to `main` only after approval, using the project's normal pull request or merge workflow. See [deployment gates](../testing-deployment.md).

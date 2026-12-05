# Phase 6.1 — Header Foundation

## Scope and status
Build a responsive, WordPress-driven header in isolation before global storefront integration. The request to proceed is treated as milestone acceptance; no Phase 6.1 screenshot, build output or local source was supplied for independent verification.

## Files created / changed
- `src/components/layout/header/AnnouncementBar.tsx` — conditional announcement with validated destination.
- `src/components/layout/header/TopBar.tsx` — desktop contact details and assigned topbar links.
- `src/components/layout/header/HeaderLogo.tsx` — approved media URL or text fallback.
- `src/components/layout/header/HeaderSearch.tsx` — disabled GET search form foundation (`/search?q=...`).
- `src/components/layout/header/HeaderActions.tsx` — disabled account, wishlist and cart controls.
- `src/components/layout/header/MainHeader.tsx` — responsive logo/search/actions layout.
- `src/components/layout/header/Header.tsx` — server-only orchestration of settings and menus.
- `src/lib/navigation/links.ts` — URL normalization and internal-link classification.
- `src/app/globals.css` — header positioning and search input styles.
- `src/app/test-header/page.tsx` — development-only preview under Suspense.

## Implementation and decisions
Reuse `getSiteSettingsSafe()` and `getNavigationMenusSafe()` from the existing connector. Fetch in parallel. Branding and contact information are driven by General Settings; topbar navigation uses the `topbar` menu location. The main header wraps its search field onto a second row below the `lg` breakpoint. Retain the existing 6/3/2 product grid. Only approved TechBazar media and CDN paths are allowed. Internal absolute links become relative; unsafe schemes and protocol-relative links are rejected. New-tab menu links use `noopener noreferrer`.

## API and environment
No new endpoint, npm dependency, secret or WordPress plugin revision. Backend remains `https://techbazar.com.bd`; existing settings and menus caches and tags are reused. Production webhook delivery is still a deployment task.

## Tests and evidence
Expected checks (not independently verified): logo or text fallback, announcement toggle, phone/email links, assigned topbar links, mobile wrapping, development-only route, no regressions.

```cmd
npx tsc --noEmit
npx eslint .
npm run build
npm audit
```
Open `http://localhost:3000/test-header` in development. After WordPress configuration changes use `node --env-file=.env.local scripts/test-webhook.mjs settings.updated` or `menus.updated`, then refresh. No new actual results supplied.

## Limitations and rollback
Header is not globally mounted; search and commerce actions are disabled until integrated. Sticky navigation, desktop mega menu, mobile drawer and dynamic favicon remain pending. Check long branding labels and contact values at narrow widths. Roll back the Phase 6.1 source changes using the relevant Git checkpoint; no database migration is involved.

## Next phase
6.2: bounded product search endpoint, debounced accessible suggestions, SKU-aware WooCommerce search, full URL-driven results and pagination. No public customer or order data.

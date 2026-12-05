# Phase 4.8 — Next.js Connector

## Scope
Server-only typed connector services for settings, menus, banners, homepage and footer.

## Files
- `src/lib/wordpress/{client,errors,schemas,settings,menus,banners,homepage,footer,index}.ts`
- `src/types/wordpress.ts`
- `src/app/api/health/connector/route.ts`
- `src/app/test-connector/page.tsx`

## Implementation
Allowlisted endpoints; HTTPS links, Zod validation, cached services and uncached fallbacks. Product queries support include, catalogVisibility and orderBy include. WooPaginatedResponse<T> exported from types/woocommerce.ts.

## Verification and evidence
User confirmed completion after missing type export fix.

## Limitations / follow-up
Live schema coverage and all-six health results not supplied; verify real data before launch.

## Regression commands
```cmd
npx tsc --noEmit
npx eslint .
npm run build
npm audit
```

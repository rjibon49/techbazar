# Phase 4.8 — Next.js Connector

## Implementation

Provide server-only typed connector services for settings, menus, banners, homepage and footer. Validate responses with Zod, use allowlisted endpoints and HTTPS URLs, and support cached services with safe fallbacks. Catalog services expose include IDs and catalog visibility.

## Source files

- `src/lib/wordpress/{client,errors,schemas,settings,menus,banners,homepage,footer,index}.ts`
- `src/types/wordpress.ts`
- `src/app/api/health/connector/route.ts`
- `src/app/test-connector/page.tsx`

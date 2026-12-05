# Phase 2 — Foundation & Security

## Scope
Server-only environment validation; security headers; indexing disabled in development; liveness endpoint.

## Files
- `src/config/env.ts`
- `src/config/site.ts`
- `src/lib/utils.ts`
- `src/app/api/health/route.ts`
- `src/app/robots.ts`
- `next.config.ts`
- `postcss.config.mjs`
- `src/app/globals.css`
- `src/app/layout.tsx`

## Implementation
Configure .env.local and .env.example; keep credentials private. Enable cacheComponents and partialPrefetching. Configure @tailwindcss/postcss and preserve @theme inline.

## Verification and evidence
CSS failure fixed by PostCSS integration; user confirmed working. Test /api/health, /robots.txt and headers.

## Limitations / follow-up
CSP, HSTS, CSRF and production rate limiting remain deployment/application tasks.

## Regression commands
```cmd
npx tsc --noEmit
npx eslint .
npm run build
npm audit
```

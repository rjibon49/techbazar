# Phase 4.7 — Cache & Webhooks

## Scope
v1.5.0; HMAC-SHA256 signed queued events and Next.js cache tags.

## Files
- `src/lib/cache/{tags,events}.ts`
- `src/lib/security/{webhook,webhook-replay}.ts`
- `src/app/api/revalidate/route.ts`
- `scripts/test-webhook.mjs`
- `includes/class-webhooks.php`
- `admin/cache-page.php`

## Implementation
Sign timestamp.eventId.rawBody with shared 64-character hex string; five-minute freshness, constant-time compare, 8KB body limit; in-memory duplicate protection; Action Scheduler/WP-Cron retry. Use revalidateTag(tag,{expire:0}). Product cache 60/300/600s stale/revalidate/expire; categories 300/1800/3600s. Live health bypasses cache.

## Verification and evidence
User confirmed completion; exact five-test/build logs not supplied.

## Limitations / follow-up
Production delivery disabled until public frontend; Redis replay protection/shared cache, queue monitoring, mutation coverage, upstream CDN consistency pending.

## Regression commands
```cmd
npx tsc --noEmit
npx eslint .
npm run build
npm audit
```

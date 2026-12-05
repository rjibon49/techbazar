# Phase 4.7 — Cache & Webhooks

## Implementation

Connect HMAC-SHA256 signed WordPress events to Next.js cache tags. Sign `timestamp.eventId.rawBody` using the shared secret; validate freshness (5 minutes), body size (8 KB), signature and replay ID. Queue delivery with Action Scheduler/WP-Cron and invalidate via `revalidateTag(tag, { expire: 0 })`. See [architecture](../architecture.md) and [API reference](../api-reference.md).

## Source files

- `src/lib/cache/{tags,events}.ts`
- `src/lib/security/{webhook,webhook-replay}.ts`
- `src/app/api/revalidate/route.ts`
- `scripts/test-webhook.mjs`
- `includes/class-webhooks.php`
- `admin/cache-page.php`

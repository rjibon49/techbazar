# Phase 8 — Final Shop Integration QA

## Status

Implementation verification in progress.

Do not mark a test completed until the
corresponding behaviour has been observed.

## Shop Page

- [ ] Shop route loads
- [ ] Product grid renders
- [ ] Product totals are accurate
- [ ] Pagination works
- [ ] Products per page works
- [ ] All sorting options work

## Category Archives

- [ ] Top-level category routes work
- [ ] Nested category routes work
- [ ] Category breadcrumbs work
- [ ] Child category navigation works
- [ ] Category scope is preserved
- [ ] Invalid categories handled

## Brand Archives

- [ ] Homepage brand links work
- [ ] Brand logo displays
- [ ] Missing logo fallback works
- [ ] Brand-specific products display
- [ ] Conflicting brand parameters rejected
- [ ] Invalid brands handled

## Advanced Filters

- [ ] Minimum price filtering
- [ ] Maximum price filtering
- [ ] Multiple brand filtering
- [ ] Stock filtering
- [ ] Sale filtering
- [ ] Attribute filtering
- [ ] Combined filters
- [ ] Dynamic collection counts
- [ ] Active filter chips
- [ ] Individual filter removal
- [ ] Clear All
- [ ] Filtered empty-state recovery

## Mobile Filtering

- [ ] Drawer opens
- [ ] Drawer closes
- [ ] Apply Filters works
- [ ] Reset All works
- [ ] Category navigation closes drawer
- [ ] Keyboard focus management
- [ ] Background scroll lock
- [ ] Desktop resize handling

## SEO

- [ ] Shop canonical correct
- [ ] Category canonical correct
- [ ] Brand canonical correct
- [ ] Paginated canonical correct
- [ ] Filtered URLs noindex
- [ ] Alternative sorting URLs noindex
- [ ] Empty collections noindex
- [ ] Dynamic titles correct
- [ ] Meta descriptions correct
- [ ] Breadcrumb JSON-LD valid
- [ ] Open Graph metadata correct

## Security

- [ ] Invalid pagination handled
- [ ] Invalid prices handled
- [ ] Invalid sorting handled
- [ ] Unsupported attribute taxonomies handled
- [ ] Invalid attribute terms handled
- [ ] Archive scope enforced
- [ ] No secret exposure

## Performance

- [ ] Request memoization reviewed
- [ ] Cache invalidation verified
- [ ] Mobile Lighthouse report recorded
- [ ] Desktop Lighthouse report recorded
- [ ] Cold cache baseline recorded
- [ ] Warm cache baseline recorded

## Build Verification

- [ ] TypeScript passes
- [ ] ESLint passes
- [ ] Production build passes
- [ ] npm audit findings reviewed
- [ ] Homepage regression passes
- [ ] Search regression passes

## Outstanding Production Verification

- Actual HTTP status for streamed not-found pages
- Production Core Web Vitals
- Cache cardinality and resource limits
- Complete sitemap implementation
- Cloudflare and infrastructure security

## Test Evidence

Record actual command output, screenshots,
observed failures and relevant API responses.

Do not include credentials or environment secrets.
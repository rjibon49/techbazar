# TechBazar Shop Performance Baseline

## Scope

- Shop Page
- Category Archive Pages
- Brand Archive Pages
- Desktop Filter Sidebar
- Mobile Filter Drawer
- Product Pagination
- Filtered Product Listings

## Environment

- Next.js production build
- WooCommerce Store API
- Existing Cache Components configuration
- Existing product and collection cache services

## Performance Targets

| Metric | Target |
|---|---|
| Largest Contentful Paint | <= 2.5 seconds |
| Interaction to Next Paint | <= 200 ms |
| Cumulative Layout Shift | <= 0.1 |
| Lighthouse Performance | >= 90 |
| Lighthouse Accessibility | >= 95 |
| Lighthouse SEO | >= 95 |

Targets are engineering objectives, not
measured performance results.

## Request Optimization

- Request-level product memoization
- Request-level collection filter memoization
- Existing persistent product caching
- Existing persistent collection caching
- Bounded product page sizes
- Bounded attribute discovery
- Disabled automatic filter request on every
  checkbox interaction

## Baseline Measurements

| Route | Device | LCP | CLS | TBT | Performance |
|---|---|---|---|---|---|
| /shop | Mobile | Pending | Pending | Pending | Pending |
| /shop | Desktop | Pending | Pending | Pending | Pending |
| Category archive | Mobile | Pending | Pending | Pending | Pending |
| Category archive | Desktop | Pending | Pending | Pending | Pending |
| Brand archive | Mobile | Pending | Pending | Pending | Pending |
| Brand archive | Desktop | Pending | Pending | Pending | Pending |
| Filtered shop | Mobile | Pending | Pending | Pending | Pending |

Lighthouse TBT is a laboratory metric.
It is not equivalent to field INP.

## Additional Measurements

- Cold cache response time: Pending
- Warm cache response time: Pending
- Upstream API request count: Pending
- RSC payload size: Pending
- Filter drawer opening responsiveness: Pending
- Server memory usage: Pending
- Filter cache cardinality: Pending

## Known Limitations

Desktop and mobile filter trees can both
be included in the server rendering process.

Request memoization reduces duplicated data
retrieval but does not eliminate duplicated
component rendering or serialized payloads.

Actual production measurements are required
before making performance improvement claims.
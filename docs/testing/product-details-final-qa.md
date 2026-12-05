# TechBazar — Final Product Details QA Checklist

## 1. Test Information

- Development Phase: 9.9
- Test Date:
- Tested By:
- Git Commit:
- Node.js Version:
- Browser:
- Environment:
- Result: Pending

Record actual results. Do not mark a check as passed
without executing the corresponding test.

## 2. Required Commands

Run from the project root:

    npx tsc --noEmit
    npm run lint
    npm run build

Start the development server:

    npm run dev

For production-style testing:

    npm run build
    npm run start

## 3. Product Routing

- [ ] Valid product slug loads
- [ ] Product card links open the correct product
- [ ] Invalid product slug shows not-found state
- [ ] Invalid product HTTP status is verified
- [ ] API failure shows an unavailable state
- [ ] Loading state renders correctly
- [ ] Product breadcrumbs are correct

## 4. Product Gallery

- [ ] Primary product image loads
- [ ] Thumbnail selection works
- [ ] Gallery navigation works
- [ ] Zoom and lightbox work
- [ ] Keyboard gallery controls work
- [ ] Broken image fallback works
- [ ] Missing product images are handled
- [ ] Mobile gallery remains responsive

## 5. Pricing and Inventory

- [ ] Regular product price is correct
- [ ] Sale product price is correct
- [ ] Regular price strikethrough is correct
- [ ] Discount percentage is correct
- [ ] Customer savings are correct
- [ ] Zero price is handled correctly
- [ ] Missing price is handled correctly
- [ ] Currency matches WooCommerce
- [ ] In-stock status is correct
- [ ] Low-stock status is correct
- [ ] Out-of-stock status is correct
- [ ] Backorder status is correct
- [ ] SKU is correct
- [ ] SKU clipboard functionality works

## 6. Quantity Selection

- [ ] Quantity increment works
- [ ] Quantity decrement works
- [ ] Minimum quantity is enforced
- [ ] Maximum quantity is enforced
- [ ] Quantity step is enforced
- [ ] Individually sold product is handled
- [ ] Estimated subtotal is correct
- [ ] Invalid quantity is rejected or normalized

## 7. Variable Products

- [ ] Product attributes render correctly
- [ ] Default variation is selected correctly
- [ ] Valid combinations can be selected
- [ ] Invalid combinations are handled
- [ ] Unavailable options are indicated
- [ ] Variation price updates
- [ ] Variation inventory updates
- [ ] Variation SKU updates
- [ ] Variation image updates
- [ ] Variation quantity limits update
- [ ] Variation subtotal updates
- [ ] Parent product fallback is correct
- [ ] Large variation catalog is reviewed

## 8. Product Information

- [ ] Description renders correctly
- [ ] Short description fallback works
- [ ] Technical specifications are correct
- [ ] Additional information is correct
- [ ] Category links work
- [ ] Empty sections are hidden
- [ ] Information navigation works
- [ ] Mobile content remains readable
- [ ] Protected descriptions remain protected
- [ ] Unsafe HTML is sanitized
- [ ] Unsafe links are rejected

## 9. Reviews and Ratings

- [ ] Average rating matches WooCommerce
- [ ] Review count matches WooCommerce
- [ ] Review list renders
- [ ] Latest sorting works
- [ ] Oldest sorting works
- [ ] Highest rating sorting works
- [ ] Lowest rating sorting works
- [ ] Review pagination works
- [ ] Rating distribution is accurate
- [ ] Partial distribution is handled correctly
- [ ] Empty review state works
- [ ] Review loading state works
- [ ] Review API error state works
- [ ] Invalid review query is rejected
- [ ] Review text cannot execute scripts

## 10. Recommendations

- [ ] Configured upsells display
- [ ] Configured cross-sells display
- [ ] Related product relationships display
- [ ] Category fallback works
- [ ] Current product is excluded
- [ ] Duplicate products are excluded
- [ ] Protected products are excluded
- [ ] Invalid products are excluded
- [ ] Empty sections remain hidden
- [ ] API failures do not break the main page
- [ ] Product cards navigate correctly
- [ ] Responsive grids remain correct

## 11. SEO and Structured Data

- [ ] Product title is correct
- [ ] Meta description is correct
- [ ] Canonical URL is correct
- [ ] Open Graph metadata is correct
- [ ] Twitter metadata is correct
- [ ] BreadcrumbList is valid
- [ ] Product JSON-LD is valid
- [ ] Simple product Offer is valid
- [ ] Variable product AggregateOffer is valid
- [ ] Structured data price matches visible price
- [ ] Structured data availability is accurate
- [ ] AggregateRating matches WooCommerce
- [ ] Unrated products omit AggregateRating
- [ ] Protected products omit Product JSON-LD
- [ ] Development noindex is correct
- [ ] Production indexing follows configuration
- [ ] Rich Results Test has been reviewed

## 12. Security

- [ ] WooCommerce secrets are absent from browser payloads
- [ ] Protected content is not exposed
- [ ] Malformed product slugs are handled
- [ ] Invalid review queries are rejected
- [ ] Description script injection is prevented
- [ ] Review script injection is prevented
- [ ] JSON-LD script termination is safely encoded
- [ ] Dependency audit has been reviewed

## 13. Responsive and Accessibility Testing

Test at representative viewport widths:

- 360px
- 390px
- 768px
- 1024px
- 1440px

- [ ] No horizontal overflow
- [ ] Gallery remains usable
- [ ] Product summary remains readable
- [ ] Quantity controls remain accessible
- [ ] Variation controls remain accessible
- [ ] Information navigation remains usable
- [ ] Review controls remain usable
- [ ] Recommendation grids remain usable
- [ ] Keyboard navigation works
- [ ] Focus indicators remain visible

## 14. Performance and Cache Verification

- [ ] Largest Contentful Paint measured
- [ ] Cumulative Layout Shift measured
- [ ] Interaction to Next Paint reviewed
- [ ] Product image transfer sizes measured
- [ ] Product API request count reviewed
- [ ] Recommendation request count reviewed
- [ ] Product cache behavior verified
- [ ] Price change invalidation verified
- [ ] Stock change invalidation verified
- [ ] Relationship change invalidation verified
- [ ] Review cache invalidation verified

## 15. Phase 10 Boundary

- [ ] Existing quantity controls remain functional
- [ ] Existing subtotal remains an estimate
- [ ] Add to Cart remains intentionally disabled
- [ ] Add to Wishlist remains intentionally disabled
- [ ] No unintended cart mutation occurs
- [ ] No unintended checkout request occurs

## 16. Final Test Record

| Test | Result | Evidence |
|---|---|---|
| TypeScript | Pending | |
| ESLint | Pending | |
| Production build | Pending | |
| Product routing | Pending | |
| Gallery | Pending | |
| Pricing and inventory | Pending | |
| Variations | Pending | |
| Product information | Pending | |
| Reviews | Pending | |
| Recommendations | Pending | |
| SEO | Pending | |
| Security | Pending | |
| Responsive design | Pending | |
| Performance | Pending | |
| Cache invalidation | Pending | |

## 17. Approval

- Implementation accepted:
- Regression testing completed:
- Outstanding issues:
- Production deployment approved:
- Approved By:
- Approval Date:

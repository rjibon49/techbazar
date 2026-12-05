# Phase 9.7 — Related Products, Upsells and Cross-sells

## 1. Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Framework: Next.js App Router
- Backend: WooCommerce
- Status: Implementation complete and accepted
- Independent live API verification: Pending

## 2. Objective

Extend the Product Details Page with relevant product
recommendations using WooCommerce product relationships
and category-based fallback.

Preserve the existing product details architecture and
reusable product presentation components.

## 3. Implemented Features

- WooCommerce configured upsells
- WooCommerce configured cross-sells
- WooCommerce related product relationships
- Category-based related product fallback
- Batch product retrieval
- Runtime relationship response validation
- Current product exclusion
- Cross-section duplicate prevention
- Password-protected product exclusion
- Invalid product exclusion
- Empty section hiding
- Responsive recommendation grids
- Non-blocking recommendation rendering
- Graceful API failure handling

## 4. Created Files

- src/lib/product-details/recommendations.ts
- src/components/product-details/ProductRecommendations.tsx

## 5. Modified Files

- src/components/product-details/ProductDetailsLayout.tsx

The existing product information components and WooCommerce
API client remain unchanged.

## 6. Data Architecture

Current WooCommerce Product
    -> Authenticated REST API relationship request
    -> Validated relationship identifiers
    -> Batched Store API product retrieval
    -> Relationship ordering
    -> Product filtering and deduplication
    -> Related product category fallback
    -> ProductRecommendations
    -> Existing ProductGrid and ProductCard components

The authenticated REST request retrieves:

- id
- related_ids
- upsell_ids
- cross_sell_ids

Administrative credentials remain server-side.

## 7. Recommendation Configuration

| Configuration | Value |
|---|---|
| Maximum products per section | 6 |
| Maximum candidate IDs per relationship | 24 |
| Maximum category fallback categories | 3 |
| Category fallback request size | 19 |

These limits bound recommendation retrieval.

Actual section size depends on available valid products.

## 8. Recommendation Priority

Products are assigned in the following order:

1. Configured upsells
2. Configured cross-sells
3. WooCommerce related products
4. Category-based related product fallback

A product already included in an earlier section is
excluded from subsequent sections.

Category fallback fills the related section only.

No automatic upsell or cross-sell relationship is fabricated.

## 9. User Interface

Section headings:

- You May Also Like
- Complete Your Purchase
- Related Products

The existing ProductGrid component is reused.

Recommendation sections appear below ProductInformation.

Empty sections are omitted.

The recommendation component is wrapped in a Suspense
boundary with a null fallback.

## 10. Caching

Relationship retrieval uses the Next.js cache architecture.

Relationship cache configuration:

| Setting | Seconds |
|---|---:|
| stale | 60 |
| revalidate | 300 |
| expire | 600 |

Cache tag:

CACHE_TAGS.PRODUCTS

Product retrieval reuses the existing WooCommerce product
service and its cache policies.

## 11. Security

- Server-only recommendation service
- Authenticated server-side relationship retrieval
- Zod response validation
- Positive integer product identifiers
- Valid product slug checks
- Protected product exclusion
- Bounded candidate retrieval
- No administrative credentials exposed to the browser

## 12. Failure Handling

If relationship retrieval fails, category-based related
recommendations may still be displayed.

If batch retrieval fails, category fallback may still run.

If all recommendation retrieval fails, the optional
recommendation sections remain hidden.

Recommendation failure must not prevent the main
Product Details Page from rendering.

## 13. Verification Evidence

Phase 9.7 syntax transpilation and mocked service checks
were reported as successful during implementation.

The project owner subsequently confirmed that the
provided files had been updated.

Full local TypeScript, ESLint, production build and live
WooCommerce relationship output were not supplied as
independent test evidence.

## 14. Known Limitations

- Recommendation availability depends on WooCommerce data.
- Catalog visibility filtering may exclude some products.
- Configured relationships require valid REST API access.
- Category fallback is category-based, not personalized.
- Recommendation failure logging may be expanded later.
- Cart-specific cross-sells remain part of Phase 10.

## 15. Regression Checklist

- [ ] Configured upsells display correctly
- [ ] Configured cross-sells display correctly
- [ ] Related products display correctly
- [ ] Category fallback works
- [ ] Current product is excluded
- [ ] Duplicate products are excluded
- [ ] Invalid products are excluded
- [ ] Protected products are excluded
- [ ] Empty sections remain hidden
- [ ] API failure does not break the product page
- [ ] Product cards navigate correctly
- [ ] Responsive layout remains correct

## 16. Next Phase

Phase 9.8 — Product SEO and Structured Data.

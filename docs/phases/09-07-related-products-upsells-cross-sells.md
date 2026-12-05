# Phase 9.7 — Related Products, Upsells and Cross-sells

## Implementation

Retrieve related, upsell and cross-sell IDs through authenticated REST on the server, batch public product reads and preserve relationship order. Use category-based related fallback; exclude current, duplicate, invalid and protected products. Limits: 6 products/section, 24 candidate IDs/relationship, 3 fallback categories, 19 fallback results/request.

## Source files

- `src/lib/product-details/recommendations.ts`
- `src/components/product-details/ProductRecommendations.tsx`
- `src/components/product-details/ProductDetailsLayout.tsx`

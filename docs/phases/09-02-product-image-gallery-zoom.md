# Phase 9.2 — Product Image Gallery, Zoom and Fullscreen Lightbox

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Frontend Domain: https://techbazar.com.bd
- Backend: WooCommerce
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Implementation Date: December 3, 2026
- Status: Implementation provided
- Runtime Verification: Pending

## 1. Objective

Extend the Product Details Page with an
interactive, responsive product image gallery,
thumbnail navigation, desktop pointer-position
zoom and fullscreen image viewing.

## 2. Implemented Features

- Dynamic WooCommerce product image gallery
- Image URL validation
- Duplicate image URL protection
- Maximum gallery image limit
- Main product image selection
- Clickable thumbnail navigation
- Selected thumbnail indicator
- Automatic thumbnail scroll positioning
- Previous and next image controls
- Circular image navigation
- Current image counter
- Desktop hover zoom
- Pointer-position zoom origin
- Fullscreen product lightbox
- Fullscreen zoom controls
- Fullscreen image scrolling
- Mobile swipe navigation
- Keyboard arrow navigation
- Escape key closing
- Modal focus management
- Background interaction blocking
- Image fallback handling
- Responsive thumbnail layout
- Reduced-motion support
- Product gallery loading skeleton

## 3. Created Files

### Utilities

- src/lib/product-details/gallery.ts

### Components

- src/components/product-details/ProductGallery.tsx
- src/components/product-details/ProductGalleryImage.tsx
- src/components/product-details/ProductGalleryThumbnails.tsx
- src/components/product-details/ProductGalleryLightbox.tsx

### Documentation

- docs/phases/09-02-product-image-gallery-zoom.md

## 4. Modified Files

- src/components/product-details/ProductDetailsLayout.tsx
- src/components/product-details/ProductDetailsLoading.tsx
- src/app/globals.css
- docs/seo/product-details-seo.md
- docs/README.md
- docs/roadmap.md

## 5. Preserved Files

- src/lib/product-details/service.ts
- src/lib/product-details/types.ts
- src/lib/woocommerce/products.ts
- src/lib/woocommerce/client.ts
- src/components/product-details/ProductPrimaryImage.tsx
- src/components/product-details/ProductDetailsSummary.tsx

The previous ProductPrimaryImage component is
retained temporarily for regression recovery.

## 6. Gallery Configuration

| Configuration | Value |
|---|---|
| Maximum product images | 50 |
| Main image aspect ratio | 1:1 |
| Desktop thumbnail size | 76px |
| Mobile thumbnail size | 64px |
| Small mobile thumbnail size | 56px |
| Zoom scale | 2x |
| Swipe threshold | 50px |
| Navigation mode | Circular |
| Lightbox overlay z-index | 1300 |
| Lightbox panel z-index | 1301 |

## 7. Architecture

WooCommerce Product Images
    -> Existing Product Details Service
    -> Normalized ProductDetailsImage array
    -> Gallery image validation
    -> ProductGallery
    -> Shared selected image state

ProductGallery
    -> Main image
    -> Thumbnail navigation
    -> Desktop pointer zoom
    -> Mobile swipe navigation
    -> Fullscreen lightbox

All image rendering uses ProductGalleryImage.

## 8. State Management

The gallery uses local React state for:

- Selected image index
- Hover zoom state
- Zoom origin
- Fullscreen modal state

Touch gesture information is maintained using refs.

Main gallery and fullscreen lightbox share
the selected image index.

The product ID is used as the gallery component
key to reset state between different products.

No global Zustand state is introduced.

## 9. Image Loading

The initial primary image is rendered eagerly
with high fetch priority.

Thumbnail images use lazy loading.

The fullscreen viewer renders its selected image
when the modal opens.

Responsive image sizes are supplied to next/image.

Existing WordPress CDN image handling is preserved.

## 10. Image Validation

Existing getSafeProductImage() validation is reused.

Invalid image URLs are rejected.

Duplicate image URLs are excluded.

Missing image alternative text falls back
to the product name.

Failed image requests display a fallback state.

## 11. Accessibility

- Native image navigation buttons
- Labelled thumbnail controls
- Selected thumbnail aria-pressed state
- Image counter announcements
- Accessible fullscreen dialog title
- Accessible fullscreen dialog description
- Modal focus management
- Escape key closing
- Focus restoration when possible
- Keyboard arrow navigation
- Visible keyboard focus indicators
- Reduced-motion styling

## 12. Responsive Behaviour

Desktop supports pointer-position hover zoom.

Mobile supports horizontal swipe navigation
and tap-to-enlarge behaviour.

Fullscreen zoom is available across supported
desktop and mobile viewports.

The thumbnail strip supports horizontal scrolling.

## 13. SEO

Existing product metadata remains unchanged.

Product image improvements include:

- Alternative text normalization
- Responsive image sizing
- Reserved main image aspect ratio
- Prioritized primary image loading
- Lazy-loaded thumbnails
- Safe image URL handling

Product image structured data is scheduled
for Phase 9.8.

## 14. Performance

The implementation avoids rendering all full-size
gallery images simultaneously.

Existing Next.js image optimization remains in use.

Product source images and WooCommerce caching
remain unchanged.

No additional WooCommerce API request is required
for gallery navigation.

Actual browser caching, image payload sizes,
LCP and CLS require runtime measurement.

## 15. Security

- Existing image URL allowlist preserved
- Invalid image URL rejection
- No arbitrary remote image proxy introduced
- No administrative credentials exposed
- No new public API endpoint introduced
- No raw HTML injection

## 16. Dependencies

No new npm packages are required.

Existing dependencies:

- next/image
- react
- lucide-react
- @radix-ui/react-dialog

## 17. Testing Evidence

Phase 9.1 implementation was provided previously.

The project owner requested progression
to Phase 9.2.

The Phase 9.2 implementation has been provided.

Local compilation, ESLint, production build,
browser interaction and image performance
verification remain pending.

## 18. Known Limitations

- Gallery zoom is digital image scaling.
- Original image resolution determines sharpness.
- Separate WooCommerce thumbnail URLs are not
  currently retained in the normalized image model.
- Unoptimized CDN thumbnails may download
  larger original image resources.
- Multi-touch pinch zoom is not implemented.
- Fullscreen zoom uses scrollable image enlargement.
- Variation-specific gallery synchronization
  remains scheduled for Phase 9.4.
- Lightbox stacking requires regression testing.
- Actual mobile swipe behaviour requires
  device-based verification.
- Production Core Web Vitals remain unmeasured.

## 19. Verification Checklist

- [ ] Multiple product images retrieved
- [ ] Primary image renders correctly
- [ ] Thumbnail selection works
- [ ] Selected thumbnail indicator works
- [ ] Previous image navigation works
- [ ] Next image navigation works
- [ ] Circular image navigation works
- [ ] Image counter is correct
- [ ] Desktop hover zoom works
- [ ] Fullscreen lightbox opens
- [ ] Fullscreen zoom works
- [ ] Fullscreen lightbox closes
- [ ] Escape key closes lightbox
- [ ] Modal focus remains inside lightbox
- [ ] Focus restoration works
- [ ] Keyboard image navigation works
- [ ] Mobile swipe navigation works
- [ ] Single-image product works
- [ ] Missing-image product works
- [ ] Broken-image fallback works
- [ ] Product navigation resets gallery state
- [ ] Product summary remains unchanged
- [ ] TypeScript verification passes
- [ ] ESLint verification passes
- [ ] Production build passes

## 20. Next Phase

Phase 9.3 — Product Pricing, Stock and SKU.
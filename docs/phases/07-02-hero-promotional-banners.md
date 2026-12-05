# Phase 7.2 — Hero Slider and Promotional Banners

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Backend: https://techbazar.com.bd
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Date: December 1, 2026
- Status: Implementation completed
- Promotional banner rendering verification: Pending

## 1. Objective

Implement dynamic homepage hero sliders and
promotional banners using the existing WordPress
Banner Builder and Homepage Builder APIs.

## 2. Implemented Features

- Dynamic hero slider
- Desktop and mobile banner images
- Responsive picture element
- Banner image validation
- Image loading failure handling
- Automatic slideshow
- Previous and next controls
- Pagination indicators
- Touch swipe navigation
- Pause and resume controls
- Pause on mouse hover
- Pause on keyboard focus
- Reduced-motion support
- Banner text overlay
- Configurable banner links
- Configurable CTA buttons
- Promotional banner grid
- Homepage section ordering
- Independent loading skeletons
- Homepage renderer integration

## 3. Created Files

### Banner Components

- src/components/homepage/banners/BannerImage.tsx
- src/components/homepage/banners/BannerSlide.tsx
- src/components/homepage/banners/HeroSlider.tsx
- src/components/homepage/banners/PromotionalBannerGrid.tsx

### Homepage Sections

- src/components/homepage/sections/HomepageHeroSection.tsx
- src/components/homepage/sections/HomepageBannerSection.tsx

### Data Service

- src/lib/homepage/banners.ts

## 4. Modified Files

- src/lib/homepage/types.ts
- src/components/homepage/HomepageRenderer.tsx
- src/components/homepage/HomepageSectionRenderer.tsx
- src/app/test-homepage/page.tsx
- src/app/globals.css

## 5. API Dependencies

GET /wp-json/techbazar/v1/banners

GET /wp-json/techbazar/v1/homepage

The existing WordPress connector services are reused.

No new public API endpoint was required.

## 6. Banner Positions

- hero
- promo_left
- promo_center
- promo_right
- homepage_mid
- homepage_bottom

Shop and category page banner integration remains
scheduled for subsequent development phases.

## 7. Hero Slider Configuration

- Default autoplay interval: 6000ms
- Minimum interval: 3000ms
- Maximum interval: 15000ms
- Maximum hero banners: 12
- Desktop aspect ratio: 8:3
- Mobile aspect ratio: 4:3

## 8. Responsive Layout

Promotional banner default configuration:

- Desktop: 3 columns
- Tablet: 2 columns
- Mobile: 1 column

Standard product grid configuration remains:

- Desktop: 6 columns
- Tablet: 3 columns
- Mobile: 2 columns

## 9. Promotional Banner Compatibility

The existing WordPress Homepage Builder provides
a single banner position selector.

A frontend compatibility workaround groups the
following positions into one promotional section:

- promo_left
- promo_center
- promo_right

The first available banner from each position is
included in the combined promotional grid.

Homepage middle and bottom banner positions
remain independent.

A dedicated All Promotional Banners option should
be introduced in a future plugin refinement.

## 10. Security

- Server-only banner retrieval
- Existing Zod API validation
- Restricted image URL validation
- Safe navigation URL normalization
- External link rel protection
- No arbitrary HTML injection
- No administrative credentials exposed

## 11. Caching

Existing WordPress banner and homepage cache
services remain in use.

Relevant cache tags:

- techbazar:banners
- techbazar:homepage

Relevant webhook events:

- banners.updated
- homepage.updated

LiteSpeed REST API cache exclusions must remain
enabled.

## 12. Testing Evidence

The project owner provided:

- Homepage Builder diagnostics screenshot
- Homepage API response
- Banner API response

The Homepage API returned six configured sections.

The Banner API returned six published banners:

- Hero banner ID 18092
- Hero banner ID 18095
- Hero banner ID 18098
- Promo Left banner ID 18101
- Promo Center banner ID 18105
- Promo Right banner ID 18106

The screenshot confirmed successful hero image
rendering, navigation arrows, pagination indicators,
and the slideshow playback control.

Desktop hero images were returned at 2048x768.

Mobile hero images were returned at 1448x1086.

Promotional images were returned at 1774x887.

## 13. Configuration Issue — Promotional Section

Homepage section ID 18108 returned:

type: latest_products

The required section type is:

type: banners

The configured banner position, display order,
item limit, and responsive columns were otherwise
consistent with the intended promotional section.

The project owner was instructed to update the
section type and invalidate the homepage cache.

Final promotional banner rendering verification
remains pending.

## 14. Known Limitations

- Banner images currently use native picture elements.
- Source images should be optimized before upload.
- Scheduled visibility is subject to cache lifetime.
- Dedicated promotional group selection is pending.
- Current test banners contain generated illustrations.
- Banner image alternative text should be configured.
- Banner destination links are currently empty.
- Full keyboard and mobile interaction testing remains
  pending.
- Individual production build logs were not inspected.

## 15. Dependencies

No additional npm packages were required.

The slider uses React state and CSS transitions.

## 16. Next Phase

Phase 7.3 — Dynamic Product Categories.
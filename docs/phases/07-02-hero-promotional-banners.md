# Phase 7.2 — Hero Slider and Promotional Banners

## Implementation

Render responsive hero images and promotional banner grids. Support autoplay, pause, swipe, keyboard navigation, CTA links, reduced motion and image fallbacks. Promotional CMS sections use type `banners`.

## Source files

- `src/components/homepage/banners/BannerImage.tsx`
- `src/components/homepage/banners/BannerSlide.tsx`
- `src/components/homepage/banners/HeroSlider.tsx`
- `src/components/homepage/banners/PromotionalBannerGrid.tsx`
- `src/components/homepage/sections/HomepageHeroSection.tsx`
- `src/components/homepage/sections/HomepageBannerSection.tsx`
- `src/lib/homepage/banners.ts`
- `src/lib/homepage/types.ts`
- `src/components/homepage/HomepageRenderer.tsx`
- `src/components/homepage/HomepageSectionRenderer.tsx`
- `src/app/test-homepage/page.tsx`
- `src/app/globals.css`

## Configuration

### Hero Slider Configuration

- Default autoplay interval: 6000ms
- Minimum interval: 3000ms
- Maximum interval: 15000ms
- Maximum hero banners: 12
- Desktop aspect ratio: 8:3
- Mobile aspect ratio: 4:3

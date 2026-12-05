# Phase 6.1 — Header Foundation

## Implementation

Render announcement, desktop top bar, branding, search and header actions from WordPress settings and menus. Retrieve configuration in parallel, normalize navigation links and use text fallback for missing logos. Wrap mobile search below the logo/actions row.

## Source files

- `src/components/layout/header/AnnouncementBar.tsx`
- `src/components/layout/header/TopBar.tsx`
- `src/components/layout/header/HeaderLogo.tsx`
- `src/components/layout/header/HeaderSearch.tsx`
- `src/components/layout/header/HeaderActions.tsx`
- `src/components/layout/header/MainHeader.tsx`
- `src/components/layout/header/Header.tsx`
- `src/lib/navigation/links.ts`
- `src/app/globals.css`
- `src/app/test-header/page.tsx`

## Configuration

Settings and menus are retrieved via `getSiteSettingsSafe()` and `getNavigationMenusSafe()`. External new-tab links use `noopener noreferrer`.

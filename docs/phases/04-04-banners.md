# Phase 4.4 — Banners

## Scope
v1.2.0 then v1.2.1; private CPT tbhc_banner with published active banners exposed through custom API.

## Files
- `includes/class-banners.php`
- `admin/banner-fields.php`
- `includes/class-admin.php`

## Implementation
Meta _tbhc_banner_settings; desktop/mobile image, heading, subtitle, link, target, position, order, category and schedule. Use nonce/capability checks. Admin menu fix: priority 5, explicit General Settings and all_items label Banners & Sliders.

## Verification and evidence
User confirmed v1.2.1 menu update working.

## Limitations / follow-up
Full scheduling/expiry tests not supplied; cache may delay scheduled visibility.

## Regression commands
```cmd
npx tsc --noEmit
npx eslint .
npm run build
npm audit
```

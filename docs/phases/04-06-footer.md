# Phase 4.6 — Footer

## Scope
v1.4.0; configurable footer with branding, menus, contacts, trust badges and payment image.

## Files
- `includes/class-footer.php`
- `admin/footer-page.php`
- `includes/class-admin.php`

## Implementation
Option techbazar_headless_footer; reuse General Settings and three footer menu locations. Four trust badge slots; copyright {year}; global logo fallback.

## Verification and evidence
Implementation supplied; user proceeded.

## Limitations / follow-up
Newsletter is configuration only, not subscription processing. Payment image does not configure gateways. Verify checkbox persistence, including first save.

## Regression commands
```cmd
npx tsc --noEmit
npx eslint .
npm run build
npm audit
```

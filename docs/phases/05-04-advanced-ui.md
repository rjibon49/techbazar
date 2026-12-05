# Phase 5.4 — Advanced UI

## Scope
Radix Dialog, Accordion and Select; shared navigation and error states.

## Files
- `src/components/ui/{Modal,Drawer,Select,Accordion,Spinner}.tsx`
- `src/components/shared/{Breadcrumb,Pagination,ErrorState}.tsx`
- `src/app/{error,not-found,loading}.tsx`
- `src/app/test-ui/{page,UIPlayground}.tsx`
- `src/components/providers/theme-provider.tsx`

## Implementation
Install @radix-ui/react-dialog, @radix-ui/react-accordion, @radix-ui/react-select. CSS animations and reduced motion; root CSS variables for portals; URL pagination preserves filters.

## Verification and evidence
User confirmed complete; individual accessibility/build logs not supplied.

## Limitations / follow-up
Test focus restoration for externally controlled dialogs, keyboard interactions, global-error for layout failures if needed. Demo controls do not perform real transactions.

## Regression commands
```cmd
npx tsc --noEmit
npx eslint .
npm run build
npm audit
```

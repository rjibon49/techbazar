# Phase 5.1 — Global Design

## Scope
Dynamic brand theme, reusable layout, buttons, inputs, badges and toasts.

## Files
- `src/config/design.ts`
- `src/lib/theme/colors.ts`
- `src/components/providers/{theme-provider,toast-provider}.tsx`
- `src/components/layout/{Container,Section}.tsx`
- `src/components/ui/{Button,Input,Badge}.tsx`
- `src/app/{globals.css,layout.tsx,test-design/page.tsx}`

## Implementation
CSS variables from cached settings; black/white contrast selection; Arial; container 1440px, wide 1600px, narrow 960px. Tailwind theme tokens.

## Verification and evidence
User confirmed completion.

## Limitations / follow-up
Final branding and typography subject to design review; check contrast for text on surfaces.

## Regression commands
```cmd
npx tsc --noEmit
npx eslint .
npm run build
npm audit
```

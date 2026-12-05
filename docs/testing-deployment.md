# Testing and deployment

## Local release gates (Windows CMD)

```cmd
cd /d D:\daktech\techbazar
npx tsc --noEmit
npm run lint
npm run build
npm audit
npm run start
```

Use `npm run dev` for development. Record observed outputs against the actual commit; a clean build is not a security guarantee. Run the module-specific QA checklists before release:

- [Homepage](testing/homepage-final-qa.md)
- [Shop and archives](testing/shop-final-qa.md)
- [Product details](testing/product-details-final-qa.md)
- [Cart and wishlist](testing/cart-wishlist-final-qa.md)

## Webhook and plugin

Run `node --env-file=.env.local scripts/test-webhook.mjs` in a development test environment. Expected status sequence: 200 valid, 200 duplicate, 401 bad signature, 401 modified body, 401 expired. Verify actual cache refresh, not just response status. Check `/api/health`, `/api/health/woocommerce` and `/api/health/connector`; diagnostic routes must not expose data in production.

Package the plugin from its parent directory (Windows CMD):

```cmd
cd /d D:\daktech\techbazar\wordpress-plugin
for /r techbazar-headless-connector %f in (*.php) do php -l "%f"
tar.exe -a -c -f techbazar-headless-connector-v1.5.0.zip techbazar-headless-connector
tar.exe -tf techbazar-headless-connector-v1.5.0.zip
```

Use one plugin root folder, back up files/database, test staging and update without deleting existing settings. Enable webhooks only after HTTPS delivery is verified.

## Release and deployment controls

- Keep `development` for active work and `main` for approved stable code. Use a private remote and inspect staged files for credentials, generated archives and local artifacts. No secrets in docs or Git history.
- Separate CMS and frontend HTTPS origins; configure DNS, SSL, canonical URLs, redirects and backups with rollback procedures.
- Validate origin/CSRF controls, rate limits, cache isolation, replay protection, gateway compatibility, order idempotency and production observability before launch.
- Verify real-user Core Web Vitals, accessibility, sitemap and indexing. Keep checkout disabled until Phase 12 passes acceptance.
- Promote only after release gates pass; deployment and merge are not performed by this documentation package.

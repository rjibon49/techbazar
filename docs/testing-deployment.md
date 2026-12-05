# Testing and deployment

## Local commands (Windows CMD)
```cmd
cd /d D:\daktech\techbazar
npx tsc --noEmit
npx eslint .
npm run build
npm audit
npm run dev
```
In a separate window: `node --env-file=.env.local scripts/test-webhook.mjs`. Expected statuses 200, 200 duplicate, 401 bad signature, 401 modified body, 401 expired. Verify actual cache refresh in production-mode local server as well.

Diagnostic paths: `/test-woocommerce`, `/test-connector`, `/test-design`, `/test-products`, `/test-ui`, `/api/health/woocommerce`, `/api/health/connector`. Development-only; set APP_ENV=production on deploy. Test invalid route and keyboard navigation. Confirm 6–3–2 grid.

## Plugin packaging
```cmd
cd /d D:\daktech\techbazar\wordpress-plugin
for /r techbazar-headless-connector %f in (*.php) do php -l "%f"
tar.exe -a -c -f techbazar-headless-connector-v1.5.0.zip techbazar-headless-connector
tar.exe -tf techbazar-headless-connector-v1.5.0.zip
```
Back up live files/database; test staging first; update existing plugin rather than deleting data. Verify all API routes and existing WooCommerce checkout. Keep one root folder in ZIP. Ignore generated archives and .env.local. Inspect staged files before commit.

## Production gates (pending)
Separate CMS origin and frontend; DNS/SSL; backups and rollback; preserve URL redirects/canonical/sitemap; actual gateway compatibility; secure customer sessions, CSRF, rate limiting, order idempotency; no shared personal caches; persistent replay protection and queue monitoring; cache freshness; security scan alert review; CI/CD and private GitHub remote verification. Enable webhook only after reachable HTTPS endpoint is verified. Do not assume a passing lint or audit establishes security.

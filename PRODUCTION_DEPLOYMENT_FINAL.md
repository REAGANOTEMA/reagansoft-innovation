# Reagansoft Innovation — Production Repair & Deployment Handoff

Domain: `https://reagansoftinnovation.com`
Primary database: `reagansoft_system` (user `reagansoft_system`, password already in private `.env`)
Mirror database: `reagansoft_website` (user `reagansoft_website`, password already in private `.env`)
MySQL host: `localhost` (as configured by the hosting provider; do not change unless the host specifies a different hostname)

## Problems identified and corrected

1. **All PHP dashboards and public PHP pages returned HTTP 500.** `inc/layout.php` had been replaced with an unused template and lost all 21 shared rendering functions (`dashboard_head`, `dashboard_footer`, `dashboard_not_found`, `public_head`, `public_footer`, `render_alerts`, `page_image`, `folio_*`, `payment_instructions_html`, etc.). Restored the full library and loaded it once from `config/config.php`.
2. **Public React pages would not compile.** `frontend/src/pages/Services.tsx` and `frontend/src/pages/ProjectDetail.tsx` had been overwritten with copies of console/portal dashboard components (wrong `../../lib` imports, missing `Services`/`ProjectDetail` exports). Restored the public versions and rebuilt `app/` successfully (`tsc -b && vite build`).
3. **Root `index.php` and `services.php` pointed to admin dashboards or a removed constant.** Restored the public SPA fallback/homepage, restored the public services page, and defined `SITE_URL` as a compatibility alias of `APP_URL`.
4. **MIME-type protection for compiled modules.** Added explicit `AddType application/javascript .js .mjs` and `AddType text/css .css` in `.htaccess` so Vite ES modules are never served as `text/html`. Existing `.htaccess` rules already return 404 for missing `/app/assets` files instead of the SPA shell and keep `/api` out of the SPA rewrite.
5. **Health-check accuracy.** `tools/healthcheck.php` checked obsolete table names (`project_requests`, `messages`) and reported false missing tables; updated to the actual 17 tables. Fixed literal `\n` output in `tools/check-production.php`.
6. **Database configuration confirmed centralized.** Every runtime PHP module loads `config/config.php` → `db()` (PDO, exceptions, prepared statements, fail-closed). `.env` holds the exact supplied credentials. No credentials exist in frontend/JS/compiled assets; no runtime API points to localhost.

## Modified files

1. `inc/layout.php` — restored shared layout/rendering function library
2. `config/config.php` — load `inc/layout.php`; add `SITE_URL` alias
3. `frontend/src/pages/Services.tsx` — restored public Services page
4. `frontend/src/pages/ProjectDetail.tsx` — restored public case-study page
5. `index.php` — restored public SPA fallback / legacy homepage
6. `services.php` — restored public services page
7. `.htaccess` — explicit JS/CSS MIME types
8. `tools/healthcheck.php` — correct required table list
9. `tools/check-production.php` — real newline output
10. `app/` — regenerated production build (fresh `index.html` + hashed `assets/*`)

## No SQL migration required

The database schema was not modified. Existing non-destructive migration files remain available separately if needed:
- `sql/system/migrations/2026-12-28-public-service-catalogue.sql`
- `sql/website/migrations/2026-12-28-public-service-catalogue.sql`

Both only `INSERT` two missing service rows with `WHERE NOT EXISTS`; they never update or delete existing records. Import through the hosting phpMyAdmin SQL tab only if those two services are missing.

## Hosting deployment instructions

1. Back up the current hosting files and both databases (`reagansoft_system`, `reagansoft_website`) before uploading.
2. Upload the project files (including `.htaccess`, `config/`, `inc/`, `api/`, `admin/`, `client/`, `assets/`, `app/`, `spa.php`, `index.php`, `services.php`, `login.php`, etc.) to the hosting document root. Do **not** upload `frontend/node_modules/`; do **not** overwrite an existing working `.env` unless it is missing or incorrect.
3. Keep the private `.env` in the project root beside `spa.php` with these exact values (already present in this workspace; set permissions to 600 where supported):
   ```
   RSI_APP_URL=https://reagansoftinnovation.com
   RSI_DB_HOST=localhost
   RSI_DB_PORT=3306
   RSI_DB_NAME=reagansoft_system
   RSI_DB_USER=reagansoft_system
   RSI_DB_PASS=<existing system database password>
   RSI_DB_MIRROR=reagansoft_website
   RSI_DB_MIRROR_USER=reagansoft_website
   RSI_DB_MIRROR_PASS=<existing website database password>
   ```
   The provided passwords are already set in the workspace `.env`; it is gitignored and blocked from web access by `.htaccess`.
4. Hosting-side requirements (verify in the control panel):
   - PHP 8.1+ with `pdo_mysql`, `mbstring`, `json`, `fileinfo`, `gd` enabled
   - MySQL users have SELECT/INSERT/UPDATE/DELETE on their respective databases (CREATE/ALTER only if running migrations)
   - Apache/LiteSpeed `mod_rewrite` enabled and `.htaccess` overrides allowed
   - `storage/logs` and `uploads` writable by PHP, not publicly readable
   - HTTPS forced with a valid certificate for `reagansoftinnovation.com`
   - Document root points to the folder containing `spa.php`, `.htaccess` and `.env`
5. Run from the hosting CLI in the project root: `php tools/db-check.php` and `php tools/healthcheck.php`. Both must show primary + mirror connections OK and 17 tables.
6. Clear hosting/CDN/browser caches.

## Verification performed in this workspace

- `php -l`: 68/68 PHP files pass.
- `npm run typecheck` and `npm run build`: pass; fresh production build written to `app/`.
- `php tools/db-check.php`: 46 ok, 0 failures against the supplied credentials and schema.
- Local PHP HTTP server smoke tests against the real database:
  - 39 public, admin and client PHP pages: HTTP 200 (logout: 302)
  - 24 admin/client API endpoints: HTTP 200 with real database records
  - Detail endpoints, public service/portfolio endpoints: HTTP 200
  - CSRF rejection on unauthenticated POST: HTTP 419; role enforcement (client → admin API): HTTP 403
  - Valid CSRF logout: HTTP 200
- **Live hosting was not accessible from this workspace.** Live domain logins and production MySQL connectivity must be confirmed with the checklist below after upload.

## Final testing checklist (on hosting)

- [ ] `GET /api/v1/auth/session` → HTTP 200 JSON
- [ ] `GET /api/v1/public/site` → HTTP 200 JSON with live settings/services (no `degraded: true`)
- [ ] Open `/`, `/services`, `/portfolio`, `/login`, `/register`; check browser console for MIME/module errors
- [ ] Sign in with a real admin account → redirected to `/console`, real dashboard stats and tables load
- [ ] Sign in with a real staff account → `/console` with staff permissions (no admin-only screens)
- [ ] Sign in with a real client account → `/portal`, own projects/invoices/messages/notifications load
- [ ] Submit a form with CSRF header/token; create, edit and delete a test record, then remove the test record
- [ ] Refresh nested URLs (`/console/projects/1`, `/portal/projects/1`); confirm no 404
- [ ] Test mobile layout and session persistence; sign out and confirm protected routes redirect to login
- [ ] Check `storage/logs/app.log` privately for any new errors after testing

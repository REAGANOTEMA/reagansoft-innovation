# ReaganSoft-Innovation — production domain and delivered-project repair

## What was changed

### Public API availability during database outages
- `api/v1/index.php`: removed the global database preflight. Each route now connects to MySQL only when that route actually needs it.
- `api/v1/routes/auth.php`: anonymous `/api/v1/auth/session` now returns a valid session/CSRF response without requiring MySQL. If an existing session cannot be revalidated because MySQL is unavailable, the endpoint fails closed by returning `user: null` and retaining the session cookie.
- `api/v1/routes/public.php`: `/api/v1/public/site` uses live database content when available. If the database is unavailable or the public query fails, it returns a limited public fallback containing five existing delivered-project records from the bundled SQL seed. It does not expose user accounts or private records.

### Delivered & live showcase
- `frontend/src/components/ProjectShowcase.tsx`: no longer silently removes delivered projects that do not have a published website URL. Projects without a URL are clearly labelled as delivered, not falsely marked live. The client-logo ticker now comes from the curated five-domain identity registry, so it remains visible even if project API data is temporarily unavailable.
- The showcase categories now include the five intended public project records: agriculture, hospitality, education and two ministry deliveries.
- The ticker keeps the five registered brand marks/domains: Reagansoft Innovation, Altar at the Gates Ministries, Salem Dominion Ministries, Iganga School of Nursing and Midwifery, and Hotel Paradise on the Nile.

### WebGL stability
- `frontend/src/components/AiGuide.tsx`: removed the Three.js/WebGL humanoid scene and uses the existing lightweight CSS humanoid illustration instead. This removes the AI guide's WebGL context-loss failure path.
- `frontend/vite.config.ts`: removed the dedicated Three.js chunk from the build configuration.

### Configuration sample
- `.env.example`: removed `localhost` and sample database identity defaults. Fill these values only with the exact private credentials and hostname from the hosting control panel.

## Verification performed in this workspace
- PHP syntax: all 60 PHP files passed `php -l`.
- Local PHP API smoke test: `/api/v1/auth/session` returned HTTP 200 JSON without a database.
- Local PHP API smoke test: `/api/v1/public/site` returned HTTP 200 JSON and the five-record public fallback without a database.
- No live hosting account, domain filesystem, production MySQL credentials, or production users were accessible here. Live login, protected dashboards and write operations therefore remain unverified.
- A fresh Vite build could not be completed in this workspace: the frontend dependency installation was incomplete and the npm registry could not be reached within the execution window. The existing `app/` compiled build is retained, but it does not contain the new TSX showcase and AI-guide changes yet.

## Exact modified files
1. `api/v1/index.php`
2. `api/v1/routes/public.php`
3. `api/v1/routes/auth.php`
4. `frontend/src/components/ProjectShowcase.tsx`
5. `frontend/src/components/AiGuide.tsx`
6. `frontend/vite.config.ts`
7. `.env.example`
8. `deploy/REPAIR-NOTES.md`

## Deployment steps

1. Back up the live files and database. Do not run `install.php` and do not import the full SQL dump over an existing database.
2. Upload the PHP files, `.htaccess`, assets and other corrected project files to the same live document root. Preserve the hosting `.env` file; it is intentionally not included in this archive.
3. On a development computer with internet access, open `frontend/` and run:
   ```bash
   npm ci
   npm run build
   ```
   This writes the refreshed frontend into the project's `app/` directory. Upload the resulting `app/` directory after the build.
4. In the hosting control panel, confirm the private server values:
   - `RSI_DB_HOST`
   - `RSI_DB_NAME`
   - `RSI_DB_USER`
   - `RSI_DB_PASS`
   These must be the exact values issued by the hosting provider. A database hostname can legitimately be `localhost` on some hosts; do not replace it unless the provider specifies another host. Never put these values in React/TSX or JavaScript.
5. Confirm PHP has PDO MySQL and mbstring enabled, Apache/LiteSpeed rewrite is enabled, and `storage/logs` is writable by PHP but not publicly readable.
6. Clear hosting/CDN/browser caches and test:
   - `https://YOUR-DOMAIN/api/v1/auth/session` — should return JSON HTTP 200 for an anonymous visitor.
   - `https://YOUR-DOMAIN/api/v1/public/site` — should return JSON HTTP 200; if the DB is unavailable it includes `degraded: true` and public showcase fallback records.
   - `https://YOUR-DOMAIN/api/v1/auth/login` — test with a real authorized account. It requires a working production MySQL connection and valid CSRF token.
   - Open the home page, check all five project categories, all five logo ticker marks, every live-site link, login, logout, `/portal`, `/console`, and the actual dashboard data/forms.

## Important production limitation

The public website and delivered-project showcase now have a database-outage fallback, but login and private dashboards must never bypass database-backed authentication. If login still returns HTTP 503, inspect the private hosting PHP error log and verify the four `RSI_DB_*` values and database-user privileges. Do not hide this failure by accepting logins without checking the database.

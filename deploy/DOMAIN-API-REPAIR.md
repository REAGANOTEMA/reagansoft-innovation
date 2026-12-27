# Domain/API and visual reliability repair

## Changes in this repair

1. `spa.php`
   - Removed the fixed canonical-origin assumption from the runtime shell.
   - Derives the runtime origin from the HTTPS request and validated host header.
   - Builds canonical and social image URLs from the current deployed origin.
   - Keeps the API and asset base paths on the same domain and installation subdirectory.

2. `api/v1/index.php`
   - Resolves API route prefixes from the deployed API script path rather than `APP_URL`.
   - Prevents a canonical URL setting or domain alias from breaking `/api/v1/...` route parsing when the app is installed in a subdirectory.

3. `frontend/src/lib/api.ts`
   - Forces API requests to remain on the exact origin serving the website.
   - Rejects an accidental cross-domain API configuration.
   - Gives a clearer message when the server returns an HTML error page instead of JSON.

4. `frontend/src/components/NeuralHero.tsx`
   - Replaced the decorative WebGL particle effect with a lightweight Canvas 2D neural-network animation.
   - This removes the THREE WebGL context-loss failure mode from the decorative hero effect.
   - Animation pauses when off-screen and respects reduced-motion preferences.

## Important: what HTTP 503 still means

The API front controller deliberately checks `db()` before dispatching API routes. Therefore `/api/v1/auth/session`, `/api/v1/auth/login`, and `/api/v1/public/site` will all return HTTP 503 if the PHP process cannot establish its configured MySQL connection. This repair fixes domain/origin and route-prefix handling; it cannot prove or repair the hosting database service or credentials without access to the live hosting environment.

If 503 continues after upload:
- Open the hosting PHP error log and `storage/logs/app.log` (if the host permits access).
- Check that PHP has `pdo_mysql` enabled.
- Check the hosting account's actual MySQL hostname, database name, database user, and grants.
- Confirm `.env` is in the project root beside `spa.php`, readable by PHP, and not publicly accessible.
- Ensure the API URL requested by the browser is exactly `https://<your-live-domain>/<optional-subfolder>/api/v1/...`.
- Test `GET /api/v1/public/site` and `GET /api/v1/auth/session` after the host-side checks.

Do not change the database host to `localhost` unless the hosting provider explicitly documents that value. The website domain and MySQL hostname are separate settings.

## Validation performed here

- PHP syntax lint: all 60 PHP files passed.
- Live HTTP requests, database connectivity, live login, and role permissions were not testable from this offline project workspace.
- A fresh frontend build was not completed because dependency installation did not finish in this environment. The existing compiled `/app` build has been retained; deploy the updated TSX source only after running `npm ci && npm run build` in the frontend directory in an environment with package-registry access.

## Upload

Back up the live project first. Upload/replace the project files while preserving the live `.env`, uploads, storage data, and database. Do not upload `node_modules`. Rebuild from `frontend` before publishing if the deployment process supports Node.js.

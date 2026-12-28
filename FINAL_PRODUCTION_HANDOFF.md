# Reagansoft Innovation — Final source handoff

This archive contains the repaired PHP + React/TypeScript source, design updates,
service catalogue compatibility work, staff image correction, quote basket,
production connection diagnostics, database migration files and deployment notes.

## Database identifiers preserved

- Primary application database: `reagansoft_system`
- Secondary mirror database: `reagansoft_website`
- Host and usernames found in the originally supplied project `.env`: `localhost`,
  `reagansoft_system`, and `reagansoft_website` respectively.
- Existing passwords are intentionally not embedded in this ZIP. Copy
  `.env.hosting.example` to `.env` and privately enter the existing passwords.
  The root `.htaccess` denies HTTP access to `.env`.

## Before replacing the live files

1. Back up the current hosting files and both databases.
2. Confirm the MySQL host and usernames in the hosting panel match the values above.
3. Create the private `.env` using `.env.hosting.example`, retaining the supplied
   database names and passwords. Do not upload `.env` to public Git or share it.
4. Confirm PHP has PDO and `pdo_mysql` enabled.
5. In `frontend/`, run `npm ci` and `npm run build`. Vite writes the production
   frontend into `app/`; deploy the rebuilt `app/` directory with the PHP source.
6. Run `php tools/db-check.php` from the hosting CLI. It is read-only.
7. Test `/api/v1/public/site`, `/api/v1/public/services/cybersecurity-solutions`,
   `/api/v1/auth/session`, login, quote submission and dashboard data.
8. Check `storage/logs/app.log` privately if an API still returns 503.

## Verification performed in this workspace

- PHP syntax: 68 PHP files passed `php -l`.
- Media registry: 61 entries checked; no missing registered files.
- Staff image and new hero architecture image exist.
- Frontend dependency installation/build could not be completed in this
  workspace because npm registry access timed out and the dependency cache was
  incomplete. The compiled `app/` assets in this archive therefore remain the
  previously supplied compiled build until the documented build is run.
- No connection to the customer's hosting account or live MySQL server was
  available here. A successful live database connection, login, or production
  API response is not claimed.

This archive is a source/deployment handoff, not proof of a completed live
hosting deployment. Do not overwrite the production installation until the
backup and deployment checks above are complete.

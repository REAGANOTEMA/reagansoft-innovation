# Reagansoft production database connection repair

## What the 503s indicate

The public site endpoint, service endpoint, login endpoint and AI endpoint all
bootstrap through `config/config.php` and the primary `db()` connection. A
503 from all of them is consistent with the primary PDO/MySQL connection
failing before the route can do its work. The React bundle is not the cause.

The source archive used for the last design update intentionally did not
include `.env` or live credentials. If that archive was extracted over the
hosting account and the existing private `.env` was removed, the app now has
no `RSI_DB_HOST`, `RSI_DB_USER` or `RSI_DB_PASS`; `db()` deliberately fails
closed rather than guessing localhost credentials.

## Required hosting values

The original project archive supplied for this repair already contained these
connection identifiers: host `localhost`, primary username `reagansoft_system`,
and mirror username `reagansoft_website`. The final package preserves those
identifiers and the database names. If your hosting control panel shows a
prefixed username or a non-local MySQL host, use the exact hosting values
instead; the PHP configuration reads them from the private `.env` file.

Copy `.env.hosting.example` to `.env` in the project root (same folder level
as `config/`). Fill the two password entries privately with the existing
production database passwords, or enter the same variables in the hosting
platform's private environment settings. Do not commit `.env` to Git. The
root `.htaccess` blocks web access to `.env`; set file permissions to 600
where supported. The downloadable ZIP intentionally does not contain your
plaintext passwords.

If your upload tool or archive extractor skips hidden (dot) files, the
application also reads `config/env.php`, a plain PHP file returning the same
keys as an array (`<?php return ['RSI_DB_HOST' => '...', ...];`). `.env` and
real server environment variables take precedence. `config/env.php` is
git-ignored, its folder is denied to the web, and packaging strips it from
the general upload archive. Either one fully configures the connection.

## Which database is primary

- `reagansoft_system` is the live application database. The API reads and
  writes users, services, projects, settings, quotations, invoices, payments,
  contact messages and activity logs here.
- `reagansoft_website` is the secondary mirror database used by the optional
  mirror/health-check utilities. It does not replace the primary database.

The SQL imports do not configure PHP credentials. Importing SQL successfully
and connecting PHP to MySQL are separate steps.

## Verify on hosting

1. Confirm the hosting PHP version supports the application and has both
   `PDO` and `pdo_mysql` enabled.
2. Confirm that the existing host/user identifiers (`localhost`, `reagansoft_system`, `reagansoft_website`) match your hosting panel.
3. Set the two existing database passwords privately in `.env` or hosting environment settings; this package does not change them.
4. Confirm the primary database user has the required privileges on
   `reagansoft_system` (SELECT, INSERT, UPDATE, DELETE, CREATE/ALTER only if
   migrations are needed). Confirm the mirror user has privileges on
   `reagansoft_website` for mirror checks.
5. Run `php tools/db-check.php` from the project root using the same PHP
   runtime/environment as the website. It is read-only. The primary
   connection and schema must pass before testing the API.
6. Test these endpoints in a browser or HTTP client:
   - `/api/v1/public/site`
   - `/api/v1/public/services/cybersecurity-solutions`
   - `/api/v1/auth/session`
   - `/api/v1/auth/login` (POST with a valid CSRF token and account)
7. Inspect the private `storage/logs/app.log` if a connection still fails.
   The application logs only a safe failure category; it never returns
   connection details to visitors.

## Current build deployment checklist (2026-12-30)

The live site is still returning `503` for `/api/v1/public/site`,
`/api/v1/public/services/hotel-management-systems` and
`/api/v1/auth/login` while `/api/v1/auth/session` returns `200`. That pattern
means the primary database connection is still failing on the live host; the
local copy is verified working, but the hosting fix below must be completed
before the live site can be called repaired.

1. Upload the updated application files, especially `api/`, `app/`, `sql/`,
   `tools/apply-visitor-migration.php` and `tools/set-password.php`. Do not
   upload `private/` or any local-only test files.
2. Put the private `.env` in the project root (or set the same `RSI_DB_*`
   variables in cPanel's environment settings). Use the exact host, database
   name, username and password from cPanel; a prepared private template exists
   outside the web root for the owner, and its contents must never be pasted
   into chat, tickets or public files.
3. Run the read-only connection check with the hosting PHP runtime:
   `php tools/db-check.php`
4. Apply the additive migrations (safe to re-run, no tables are dropped):
   `php tools/apply-public-service-migration.php`
   `php tools/apply-visitor-migration.php`
5. Verify live endpoints and sign-in:
   - `GET /api/v1/public/site` -> 200
   - `GET /api/v1/public/services/hotel-management-systems` -> 200
   - `POST /api/v1/auth/login` with a valid CSRF token -> 401/200, never 503
   - `GET /api/v1/auth/session` -> 200
6. After the visitor migration is applied, load the public site and confirm
   `POST /api/v1/public/track` returns `tracked: true`, then open
   `/console/visitors` as an administrator to see visitor sessions and alerts.
7. If an administrator password is forgotten, do not overwrite production
   credentials in SQL. Use the CLI-only helper on the server:
   `php tools/set-password.php admin@reagansoft.com`
   It prompts for a new password, updates only that account, and never prints
   the password or hash.

Never upload `.env` or `private/` into a public web-accessible directory and
never commit them to Git.

## Important

Do not upload a `.env` containing credentials into a public Git repository.
Do not paste database passwords into support chats. Rotate any credentials
that have already been disclosed. Never change the database names to the
mirror just to make the public site respond; the app's primary data belongs
in `reagansoft_system`.

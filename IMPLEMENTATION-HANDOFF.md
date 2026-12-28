# Reagansoft Innovation — implementation handoff

## Changes made in source

- Repaired public service slug compatibility in `api/v1/routes/public.php`. Current marketing slugs and previously shared aliases resolve to the existing active service records. In particular, `artificial-intelligence-software-and-automation`, `software-and-automation` and related AI aliases resolve to the existing `chat-automation` record.
- Connected all 12 public catalogue service slugs and the additional LiveShowcase service links to existing database records or the two safe migration records. Service detail pages use the catalogue's service-specific description and capabilities while retaining database-backed service IDs, prices, pricing models and delivery values.
- Removed the service-list and service-detail fake fallback records. A missing database record now returns a real 404; a database failure is allowed to surface as a service-unavailable error instead of being disguised as a missing service.
- Added a safe, repeatable SQL migration for the two catalogue services absent from the supplied database export: Lost Phone Tracking Solutions and Developer Training and Software Development Education. Existing service prices and records are not updated. Apply the migration to `reagansoft_system`; the same file is provided for installations that maintain `reagansoft_website`. A CLI-only helper is included at `tools/apply-public-service-migration.php`.
- Corrected the About page team section to use `media('team')` and `MEDIA_ALT.team`, with the requested heading and copy. The staff photo uses a 4:3 crop to preserve the full group and faces.
- Added a persistent React quote basket, service-detail add-to-basket action, basket route, service thumbnails, quantity controls and a PHP quotation-request endpoint. The endpoint validates service IDs and quantities against active database rows, derives all displayed prices from the database, records the request in `contact_messages` and notifies staff. It does not accept browser-submitted prices or initiate payment.
- Aligned the Services page's public slugs with database slugs so it uses database prices when the matching record exists, rather than silently showing stale catalogue fallback prices.
- Updated source typography to Sora, Inter and IBM Plex Mono.
- Removed an analytics radar panel that used arbitrary scaling rather than a meaningful database-backed measure; the remaining charts use the existing analytics API data.
- Removed hardcoded database passwords and the implicit localhost database fallback. Missing DB configuration now fails closed.

## Verification completed

- PHP syntax: all 68 PHP files passed `php -l`.
- TypeScript/TSX parsing: 90 source files parsed with zero syntax diagnostics.
- Relative TypeScript imports: 92 files checked; no missing relative imports found.
- Service URL mapping: all 18 public catalogue / LiveShowcase / legacy slug inputs resolved to an existing database slug or a slug provided by the migration.
- Media registry: 59 unique registered image files checked; none missing from `assets/img`.
- Direct PHP/CSS/JS/HTML image references: 99 checked; none missing.
- SQL migration: checked for destructive `DROP`, `TRUNCATE`, `DELETE` or `UPDATE services` statements; none found.

## Not verified in this environment

- The full Vite production build could not run. `npm ci` timed out because this environment could not resolve `registry.npmjs.org`; the partial `node_modules` folder was removed from the handoff. See `deploy/BUILD_REQUIRED.md`.
- The database could not be connected to or migrated here because this PHP runtime does not have the `pdo_mysql` extension. The safe migration SQL is included but must be applied to the live primary database (and mirror, if maintained).
- The live domain/API could not be fetched from this environment, so production HTTP status, authentication, database reads/writes, quotation submission, and browser console/network checks remain unverified.
- The `/app` directory remains the previously supplied compiled bundle. Rebuild it from `frontend/` before deploying the source changes; do not treat the old compiled bundle as containing the new React work.
- Existing dashboard modules and database-backed charts were inspected, but role-by-role live dashboard operations could not be tested without a working database connection.

## Security

The uploaded archive included a `.env` file. It is excluded from this handoff. Rotate the database credentials and external API keys that were present in that uploaded file, then update the hosting `.env`. See `SECURITY-NOTES.md`.

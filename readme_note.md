# Critical issues and unfinished work

Project recheck: 30/11/2026. Findings are grouped by the team member responsible for the relevant area. Items marked shared need coordination between backend and frontend.

## Abdelali Khairi (`a-khairi`)

**Product Owner / Backend** — Express, authentication, JWT, 2FA, profile API, friends API, validation and API documentation.

- **No critical backend auth or friends API failure was found in the checks performed.** Backend auth/friend tests passed, including the 2FA challenge-cookie guard and friendship-check route.
- **2FA verification coverage is incomplete:** add backend tests for valid and invalid TOTP login codes. The frontend login challenge is missing; see Mohammed's section.
- **Friendship integration is shared:** the backend `GET /api/friends/checkisfriend/:id` endpoint exists, but the public profile response does not carry friendship state. Mohammed's UI should call the dedicated endpoint and display/rollback state based on its response.

## Salah-Eddine El Himeur (`sel-hime`)

**Technical Lead / Backend** — Prisma/PostgreSQL, products/categories, search/filter/pagination, GDPR and upload backend.

- **Upload security:** the backend checks `file.mimetype` but does not verify file signatures. Spoofed image types may pass; implement server-side content validation and tests. Coordinate the accepted formats with Mohammed's UI.
- **Demo seed is unfinished:** `backend/prisma/seed.js` is empty, so `make seed` does not create repeatable demo data.
- **Prisma dependency security:** backend `npm audit` reports 22 findings (3 high, 19 moderate); `npm audit --omit=dev` reports 3 high findings in the Prisma/effect dependency chain. Review compatible upgrades and rerun tests.
- **GDPR backend is implemented and tested**, but the end-to-end browser flow is not verified; see Mohammed's section.

## Abdelilah Ismaili Alaoui (`abismail`)

**Project Manager / DevOps** — Docker Compose, Nginx HTTPS, health/status, ELK, Prometheus/Grafana, alerting and Make targets.

- **Custom HTTPS port mismatch:** default HTTP 8080 -> HTTPS 8443 redirect was tested and works. Nginx hardcodes 8443 while Compose allows `NGINX_HTTPS_PORT` to change; custom port configurations will redirect incorrectly.
- **Backend restart/DNS lifecycle (known limitation):** nginx resolves the static `backend:3000` upstream once at startup. If the backend container is recreated alone, `docker compose restart nginx` is required. Listed in the README's Known Limitations.
- **Backup recovery tested 2026-12-05:** a restore was run against the live database with real data. Restoring an empty automated dump deleted the data; restoring a dump containing data recovered it. `Docs/disaster-recovery.md` now requires checking a dump's row counts before `make restore`. `backup.sh` now writes to a `.tmp` file and renames it only on success, and `BACKUP_FILE` was removed from `.env`/`.env.example`.
- **`/api/metrics` exposure fixed 2026-12-05:** nginx previously blocked only the exact path `/api/metrics`, so `/api/Metrics` returned the metrics publicly. The block is now case-insensitive (`location ~* ^/api/+metrics`); `/api/metrics`, `/api/Metrics`, `/api/METRICS`, `/api//metrics` and `/api/metrics/` return 404.
- **Monitoring snapshot (30/11/2026):** backend scrape and heap metric were present; no Prometheus alerts were firing. Not load-test validation. Alertmanager has no external receiver, so alerts are not delivered outside Alertmanager.

## Mohammed Laidi (`mlaidi`)

**Developer / Frontend** — React/Vite, Tailwind, marketplace, i18n/RTL and upload UI.

- **Critical, shared 2FA flow:** frontend has no setup/QR or login-code challenge. `AuthContext` currently treats `requires2fa` as an authenticated user before code verification. Keep the user logged out until the challenge succeeds; add UI tests for setup and valid/invalid codes.
- **Friend UI is incomplete:** public profile does not call `checkisfriend`; actions update optimistically and swallow errors. Load the backend state, roll back on failure, and show a useful error.
- **GDPR UI is incomplete:** replace `window.prompt()` with a password/confirmation modal; revoke the export Blob URL; test browser export, deletion confirmation link and final deletion.
- **Upload format mismatch:** UI accepts `image/*`, while backend allows JPEG, PNG and WebP. Align accepted formats and size/count limits with Salah's backend validation.
- **Stale upload API helper:** `apiUploadProductImage()` targets `POST /api/products/upload`, which returns 404 because no such backend route exists. It is currently unused; remove it or implement and test the route before relying on it. Current product creation uploads images through `POST /api/products`.
- **Legal content is inaccurate:** Privacy Policy/Terms claim Google sign-in, messaging, checkout/orders, reviews and recommendations that are not implemented as described. Remove those claims or clearly label simulated/planned behavior.
- **i18n/RTL is unfinished:** some user-facing strings remain hardcoded and full RTL layout has not been verified across screens.
- **Product card accessibility is unfinished:** the clickable card is a `<div>` without keyboard semantics/focus; make the open action keyboard accessible and keep delete separate.
- **Frontend has no automated test files.** `npm test` exits successfully only because `--passWithNoTests` is enabled. Add focused tests for the critical flows above.
- **Frontend dependencies need security updates:** audit reports 7 findings (2 critical, 1 high, 4 moderate); `npm audit --omit=dev` reports 3 (1 high, 2 moderate). Review compatible upgrades and re-audit.

## Verification completed

- Backend: **10 Jest suites, 86 tests passed** in the Node 20 container. Jest emitted an open-handle warning after completion.
- Frontend: production build passed with Node 20. Test command found no test files.
- Browser/API smoke checks passed for home and marketplace rendering, product modal, search, campus/category filters, price sorting, pagination, public profile API, health/status, and invalid-login feedback.
- Product/category APIs returned data; invalid product/profile inputs returned 400; protected endpoints returned 401 when unauthenticated.
- Authenticated account flows (successful login, 2FA, friend changes, uploads, GDPR export/deletion) were not exercised in the browser because no test account was provided and the live database was not modified.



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

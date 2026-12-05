*This project has been created as part of the 42 curriculum by a-khairi, sel-hime, abismail, mlaidi.*

# CampusCart

## Description

CampusCart is a student marketplace for discovering, publishing and managing local campus listings. Users can create accounts, manage profiles and avatars, enable TOTP Two-Factor Authentication (2FA), browse listings by category/campus/search/sort with pagination, publish listings with images, manage friend connections with live presence heartbeats, export their GDPR data, and monitor service health.

The backend uses Express and Prisma with PostgreSQL. The frontend uses React, Vite and Tailwind CSS. Nginx terminates HTTPS, Docker Compose starts the complete stack, and Prometheus/Grafana plus an optional ELK stack provide monitoring and log management.

## Instructions

### Prerequisites

- Docker and Docker Compose
- GNU Make
- OpenSSL
- A modern browser (Chrome is the reference browser; Firefox and Brave are also tested)
- `curl`
- Ports `8443`, `8080`, `5433`, `5555`, `9090`, `9093`, `3001`, `9101` and `9187` free; `make install` also needs `9200`, `5601` and `12201/udp`

### Configuration

Copy the example environment files and replace the placeholders:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

At minimum, set `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `JWT_SECRET`, `GRAFANA_ADMIN_PASSWORD`, `ELASTIC_PASSWORD`, `KIBANA_PASSWORD`, `KIBANA_ENCRYPTION_KEY` and `LOGSTASH_PASSWORD`.

### Start

```bash
make install
```

Open `https://localhost:8443`. HTTP on port `8080` redirects to HTTPS.

`make install` starts the whole stack, ELK included, and runs the one-time ELK setup:

1. generates the self-signed certificate;
2. starts Elasticsearch alone and waits until it is healthy;
<<<<<<< HEAD
3. creates the `kibana_system` password, the `logstash_writer` role and the `logstash_internal` user, then installs the ILM policy and index template, so the first Logstash index is already managed;
=======
3. creates the `kibana_system` password, the `logstash_writer` role and the `logstash_internal` user, then installs the ILM policy and index template, so the first Logstash index is already managed, and registers the snapshot repository `campuscart-backups` and the SLM policy `logstash-snapshots`;
>>>>>>> ade5eae4002da2ac6a6f21963199844bc00e9061
4. starts every other service, Logstash and Kibana included, and waits for their healthchecks;
5. polls Kibana's `/api/status` until it answers;
6. imports the Kibana dashboard from `monitoring/kibana/dashboards.ndjson`;
7. restarts nginx.

`make up` starts the application and monitoring without ELK (no Elasticsearch, Logstash or Kibana). It is used by CI and for day-to-day development.

### Services

| Service | URL | Login |
|---|---|---|
| Application | `https://localhost:8443` | — |
| Grafana | `http://127.0.0.1:3001` | `admin` / `GRAFANA_ADMIN_PASSWORD` |
| Prometheus | `http://127.0.0.1:9090` | none |
| Alertmanager | `http://127.0.0.1:9093` | none |
| Kibana (`make install` only) | `http://127.0.0.1:5601` | `elastic` / `ELASTIC_PASSWORD` |
| Prisma Studio | `http://127.0.0.1:5555` | none |

Everything except the application is bound to `127.0.0.1` and served over plain HTTP.

### Health, status and metrics

| Endpoint | Through nginx | Response |
|---|---|---|
| `/api/health` | yes | `200 {"status":"ok"}` whenever the backend process answers. Used by the Docker healthcheck and CI. |
| `/api/status` | yes | Runs `SELECT 1` against PostgreSQL. `200`, `services: {backend: "up", database: "up"}` if it succeeds; `503`, `status: "degraded"`, `services: {backend: "up", database: "down"}` if it fails. |
| `/api/metrics` | no (`404`) | Prometheus text format. Blocked at nginx with a case-insensitive match (`location ~* ^/api/+metrics`), so `/api/Metrics` and `/api//metrics` are blocked too. Prometheus scrapes `backend:3000` directly on the Docker network. |

```bash
curl -k https://localhost:8443/api/health
curl -k https://localhost:8443/api/status
curl -k -o /dev/null -w '%{http_code}\n' https://localhost:8443/api/Metrics
```

### Monitoring

- Prometheus scrapes every 5 s: backend, node-exporter, postgres-exporter, Prometheus, Alertmanager and Grafana (`monitoring/prometheus/prometheus.yml`).
- Backend metrics: Node.js defaults, `http_requests_total`, `http_request_duration_seconds`, and two gauges refreshed on each scrape, `campuscart_users_total` and `campuscart_products_total`.
- Grafana provisions the Prometheus datasource and the dashboard in `monitoring/grafana/dashboards/backend-overview.json`, which includes one panel per gauge.
- Alert rules (`monitoring/prometheus/alerts.yml`): `BackendDown` (backend scrape fails for 1 min) and `HighHeapUsage` (heap above 90% for 5 min). Firing alerts are sent to Alertmanager.

### ELK

<<<<<<< HEAD
Containers log through the Docker `gelf` driver to Logstash on `127.0.0.1:12201/udp`. Logstash writes to `logstash-*` indices as `logstash_internal`. The ILM policy is in `monitoring/elasticsearch/ilm-policy.json`.
=======
Containers log through the Docker `gelf` driver to Logstash on `127.0.0.1:12201/udp`. Logstash writes to `logstash-*` indices as `logstash_internal`.

- Retention: the ILM policy (`monitoring/elasticsearch/ilm-policy.json`) keeps indices in Elasticsearch for 7 days.
- Archiving: the SLM policy `logstash-snapshots` (`monitoring/elasticsearch/slm-policy.json`) snapshots `logstash-*` daily at 01:30 (Elasticsearch cron, UTC) to the filesystem repository `campuscart-backups`, stored in the `es_snapshots` volume at `/snapshots`. Snapshots expire after 30 days.
- The ILM delete phase has `wait_for_snapshot` on `logstash-snapshots`, so an index is not deleted before a snapshot of it exists.
- `make elk-snapshots` registers the repository and the SLM policy.
>>>>>>> ade5eae4002da2ac6a6f21963199844bc00e9061

### Database backup and restore

The `db-backup` service writes `backups/campuscart-YYYY-MM-DD-HHMMSS.dump` 60 s after it starts, then every 24 h, and deletes dumps older than 7 days. A failed dump leaves no `.dump` file.

Before any restore, inspect the dump: an empty dump restored with `make restore` deletes the live data. Follow [Docs/disaster-recovery.md](Docs/disaster-recovery.md).

### CI

`.github/workflows/ci.yaml` runs lint and tests for backend and frontend, then runs `make ci` (`certs` + `up`) and checks `/api/health`, `/` and `/products` through nginx. ELK is not started in CI.

### Makefile reference

| Target | Action |
|---|---|
| `make install` | Full stack with ELK and one-time ELK setup (see above) |
| `make up` | Generate certificate, `docker compose up --build -d --wait` without ELK, restart nginx |
| `make ci` | `certs` + `up` (used by CI) |
| `make down` | Stop and remove containers; volumes are kept |
| `make clean` | Same as `make down` |
| `make fclean` | Stop and remove containers and volumes (database, Prometheus, Grafana, Alertmanager, Elasticsearch data). `./backups/` is kept |
| `make re` | `clean` then `up` |
| `make build` | Build images |
| `make ps` | List containers |
| `make logs` | Follow logs of all services |
| `make seed` | Run `prisma/seed.js` in the backend container |
| `make certs` | Regenerate the self-signed certificate |
| `make backup` | Write `backups/manual-YYYY-MM-DD-HHMMSS.dump` |
| `make restore BACKUP_FILE=<file>` | `pg_restore --clean --if-exists` into the live database. Inspect the file first ([Docs/disaster-recovery.md](Docs/disaster-recovery.md)) |
<<<<<<< HEAD
| `make elk-users`, `make elk-ilm`, `make kibana-import` | Individual ELK setup steps run by `make install`; need Elasticsearch / Kibana running |
=======
| `make elk-users`, `make elk-ilm`, `make elk-snapshots`, `make kibana-import` | Individual ELK setup steps run by `make install`; need Elasticsearch / Kibana running |
>>>>>>> ade5eae4002da2ac6a6f21963199844bc00e9061

## Team Information

| Member | Login | Role | Main responsibilities |
|---|---|---|---|
| Abdelali Khairi | `a-khairi` | Product Owner / Backend | Express architecture, authentication, 2FA, users, friends, presence heartbeat, API validation |
| Salah-Eddine El Himeur | `sel-hime` | Technical Lead / Backend | Prisma/PostgreSQL, products, upload backend, GDPR, search/filter/pagination |
| Abdelilah Ismaili Alaoui | `abismail` | Project Manager / DevOps | Docker Compose, nginx HTTPS, `/api/health`, `/api/status`, status page, Prometheus, Grafana, ELK, CI-oriented Make targets |
| Mohammed Laidi | `mlaidi` | Developer / Frontend | React/Vite frontend, Tailwind UI, marketplace pages, 2FA/friends/GDPR UI, i18n, RTL and upload UI |

### Project Management

- Work is divided by feature area and integrated through pull requests and merge commits.
- Contributions are tracked through GitHub branches and commit history.
- Backend and frontend changes are organized by route, controller, service, Prisma model and page/component ownership.
- No chat, Socket.IO or notification module was implemented.

## Technical Stack

- **Frontend:** React 18, Vite 5, React Router, Tailwind CSS 4, i18next
- **Backend:** Node.js, Express 4
- **Database:** PostgreSQL 16 with Prisma 7 ORM
- **Security:** bcrypt, HttpOnly JWT cookies, TOTP/otplib, Zod validation
- **Uploads:** Multer, server-side MIME/size validation, cleanup on failed validation
- **Proxy:** nginx with HTTP-to-HTTPS redirect
- **Containers:** Docker and Docker Compose
- **Monitoring:** Prometheus, Grafana, Alertmanager, Node Exporter and PostgreSQL Exporter
- **Log management:** Elasticsearch, Logstash and Kibana

Express was chosen for its routing/controller ecosystem, while Prisma provides typed database access and migrations. PostgreSQL was chosen for relational data, constraints and reliable transactions.

## Database Schema

The Prisma schema is at [backend/prisma/schema.prisma](backend/prisma/schema.prisma). It defines:

- `User`: account credentials, profile fields, avatar, 2FA secret (`twoFactorSecret`, `istwofactore`), GDPR consent and `lastSeenAt` online tracking
- `Category`: category names and icons
- `Product`: seller, category, title, description, price and campus location
- `ProductImage`: image URL linked to a product
- `Friendship`: requester, addressee and `PENDING`/`ACCEPTED`/`BLOCKED` status
- `GdprRequest`: export/delete request type and status
- `DeleteToken`: temporary token used for confirmed account deletion

Main relations: a user creates products, a product belongs to a category, a product has multiple images, users send friendships, and GDPR requests belong to users.

## Implemented Features

| Feature | Owner | Implementation |
|---|---|---|
| Registration and login | Abdelali | bcrypt password hashing, HttpOnly JWT cookies, Zod validation |
| 2FA | Abdelali and Mohammed | Backend TOTP setup, login-verification and disable routes + frontend QR setup (`SettingsModal`), 6-digit login challenge (`SignIn`), and `twoFactorEnabled` in `/api/auth/me` |
| Profile and public profile | Abdelali | profile update, public profile, bio/phone/campus fields |
| Online presence | Abdelali and Mohammed | login/register/2FA login and 30s frontend `PresenceHeartbeat` (`POST /api/auth/heartbeat`) update `lastSeenAt`; logout clears it |
| Avatar management | Abdelali and Salah | multipart upload, default avatar, replace/remove and file cleanup |
| Friends | Abdelali and Mohammed | API + UI support send/accept/decline/cancel/remove/list and `checkisfriend/:id` status check with optimistic rollback |
| Products and categories | Salah | create/list/detail/delete listings and category API |
| Advanced search | Salah and Mohammed | search, category/campus filtering, price sorting and pagination |
| Upload UI and backend | Salah and Mohammed | image preview, MIME/size validation and deletion cleanup (`AddProductModal` still uses `image/*` vs `EditProfileModal` JPEG/PNG/WebP) |
| GDPR export/delete | Salah and Mohammed | JSON export works end-to-end; account deletion UI currently calls `DELETE /api/gdpr` while backend route is `DELETE /api/gdpr/delete` (404 mismatch) |
| Health and status | Abdelilah | `/api/health`, `/api/status`, database ping, frontend `/status` page; daily backup and restore tooling |
| HTTPS deployment | Abdelilah | nginx TLS, HTTP redirect and Docker Compose |
| Prometheus/Grafana | Abdelilah | `/api/metrics`, exporters, dashboards and alert rules (`alertmanager.yml` receiver is a placeholder) |
| ELK | Abdelilah | Elasticsearch, Logstash, Kibana, secured users and ILM policy |
| i18n | Mohammed | English, French and Arabic resources (394 keys each) with language switching; `PrivacyPolicy` and `TermsOfService` remain hardcoded |
| RTL | Mohammed | Arabic document direction and RTL styling across app pages; `PrivacyPolicy` and `TermsOfService` stay `dir="ltr"` |

## Modules

The points below reflect the verified code state as of **2026-12-04**. Only modules whose full end-to-end flow works without blocking bugs are counted as validated.

| Module | Type | Points | Owner | Verified Status & Evidence |
|---|---|---:|---|---|
<<<<<<< HEAD
| Framework for frontend and backend | Major | 2 | Abdelali, Salah, Mohammed | ✅ Validated — React 18 / Vite 5 frontend and Express 4 backend |
| Standard user management and authentication | Major | 2 | Abdelali (+ Mohammed UI) | ✅ Validated — profile, avatar, friends (`checkisfriend`, accept/decline/cancel/remove), presence heartbeat |
| ORM | Minor | 1 | Salah | ✅ Validated — Prisma 7 schema, migrations and Prisma models |
| Advanced search | Minor | 1 | Salah and Mohammed | ✅ Validated — search text, category/campus filters, sort and pagination |
| Health check/status with backups | Minor | 1 | Abdelilah | ✅ Validated — `/api/health`, `/api/status`, frontend `/status`, database health, daily backup and `make restore` |
| Monitoring with Prometheus and Grafana | Major | 2 | Abdelilah | ✅ Validated — custom metrics, exporters, Grafana provisioning and alert rules |
| ELK log management | Major | 2 | Abdelilah | ✅ Validated — Elasticsearch, Logstash, Kibana, security and 7-day ILM (`make install`) |
| Additional browser support | Minor | 1 | Team | ✅ Validated — Chrome, Firefox and Brave compatibility matrix below |
| Complete 2FA | Minor | 1 | Abdelali and Mohammed | ✅ Validated — QR setup, enable, 6-digit login challenge, disable, and `twoFactorEnabled` persisted via `/api/auth/me` |
| GDPR compliance | Minor | 0 (1 potential) | Salah and Mohammed | ❌ Not validated yet — export works, but delete hits 404 (`DELETE /gdpr` vs `DELETE /gdpr/delete`) and controller/routes are out of sync with `gdpr.test.js` |
| **Total** | | **13 validated / 14 target** | | **1 more validated point is required** (fixing GDPR delete reaches 14) |
=======
| Framework for frontend and backend | Major | 2 | Abdelali, Salah, Mohammed | React/Vite frontend and Express backend |
| Standard user management and authentication | Major | 2 | Abdelali | profile, avatar, friends, online/last-seen presence, secure login |
| 2FA (frontend incomplete) | Minor | 1 potential (not validated) | Abdelali | Backend TOTP routes exist; frontend setup and login challenge are missing |
| ORM | Minor | 1 | Salah | Prisma schema, migrations and Prisma models |
| Advanced search | Minor | 1 | Salah and Mohammed | search text, category/campus filters, sort and pagination |
| GDPR compliance | Minor | 1 potential (not validated) | Salah | Export and confirmation-based deletion APIs exist; complete browser flow is not verified |
| Health check/status with backups | Minor | 1 | Abdelilah | `/api/health`, `/api/status`, frontend `/status`, database health, daily backup and `make restore` |
| Monitoring with Prometheus and Grafana | Major | 2 | Abdelilah | custom metrics, exporters, Grafana provisioning and alerts |
| ELK log management | Major | 2 | Abdelilah | Elasticsearch, Logstash, Kibana, security, 7-day ILM retention and daily SLM snapshots kept 30 days |
| Additional browser support | Minor | 1 validated | Team | Firefox and Brave compatibility matrix below; Chrome is the reference browser |
| **Total** | | **14 potential / 12 validated** | | The evaluation requires 14 validated points; at least 2 more points must be validated or added |
>>>>>>> ade5eae4002da2ac6a6f21963199844bc00e9061

### Browser compatibility

Manual checks were run on 2026-11-29 with Chrome 157.0.8103.50, Firefox 160.0, and Brave 157.1.99.56. Firefox and Brave passed checks for marketplace rendering, category filtering, search, price sorting, pagination, product details, login/profile navigation, edit-profile/new-listing/account-settings modals, status and legal pages, French and Arabic language switching, and a 390px mobile-sized viewport with no horizontal overflow. The Chrome reference check also covered marketplace filtering/search/sort/pagination, language switching, responsive layout, and signup.

No browser-specific rendering or interaction defects were found in these flows, so no browser-specific source changes were needed. Safari, Edge, and physical mobile devices were not tested. Brave shares Chromium's browser engine with Chrome; Firefox provides the additional Gecko-engine check. The browser sessions used a temporary local HTTP bridge because the local nginx certificate is self-signed, so these checks do not validate browser TLS trust. This matrix should be re-run for the newly wired 2FA, friend-state, and fixed GDPR flows.

### Modules not claimed

- **File upload and management:** previews, size/MIME checks and deletion exist, but server-side magic-byte validation, document formats, upload progress, and a complete dedicated upload/delete API are missing.
- **Multiple languages:** translation resources (`en.json`, `fr.json`, `ar.json`) have matching keys, but `PrivacyPolicy` and `TermsOfService` remain hardcoded in English.
- **RTL support:** Arabic direction and RTL classes exist across core screens, but `PrivacyPolicy` and `TermsOfService` remain `dir="ltr"`.
- **Custom design system:** 14 reusable components exist in `frontend/src/components/ui/`, though not currently documented/claimed as a module.
- **Real-time WebSockets and chat:** Socket.IO and chat APIs are not present.
- **Notifications:** no notification model or notification API is present.
- OAuth 2.0, PWA, SSR, public API, microservices and gaming modules are not implemented.

## API Documentation

Detailed API documentation is stored in [Documentation_API/](Documentation_API).

The main route groups are:

- `/api/auth`
- `/api/users`
- `/api/friends`
- `/api/category`
- `/api/products`
- `/api/gdpr`
- `/api/status`
- `/api/health`
- `/api/metrics` (internal only — nginx returns 404; scraped directly by Prometheus)
- `/uploads`

All browser-facing traffic is served through nginx over HTTPS.

## Resources

- [React documentation](https://react.dev/)
- [Express documentation](https://expressjs.com/)
- [Prisma documentation](https://www.prisma.io/docs)
- [PostgreSQL documentation](https://www.postgresql.org/docs/)
- [Vite documentation](https://vite.dev/)
- [Tailwind CSS documentation](https://tailwindcss.com/)
- [i18next documentation](https://www.i18next.com/)
- [Prometheus documentation](https://prometheus.io/docs/)
- [Grafana documentation](https://grafana.com/docs/)
- [Elastic/Logstash/Kibana documentation](https://www.elastic.co/docs/)
- [OWASP password storage cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

AI assistance was used to identify duplicate or unused dependencies, audit subject requirements against repository code, and organize README documentation. All generated suggestions were checked against the project files and tests.

## Known Limitations

- Chat and real-time notifications are not implemented.
- nginx resolves the `backend` upstream once at startup; if the backend container is recreated alone, run `docker compose restart nginx`.
- Alertmanager's only receiver has no integration: alerts reach Alertmanager but are not sent to any external channel.
- Grafana, Kibana and Prometheus are plain HTTP, reachable only on `127.0.0.1`.
- The TLS certificate is self-signed, because no certificate authority issues certificates for `localhost`; browsers show a warning.
- CI runs `make up`, so ELK is not tested in CI.
<<<<<<< HEAD
=======
- Elasticsearch stops allocating shards above 90% disk use, so a full disk puts the cluster in a red state; `docker builder prune` is part of the runbook.
>>>>>>> ade5eae4002da2ac6a6f21963199844bc00e9061
- `backend/prisma/seed.js` is empty, so `make seed` does not create repeatable demo listings. Demo data added manually to the current database is not available after a fresh database setup.
- The Privacy Policy and Terms pages describe features that are not implemented, including Google sign-in, messaging, checkout, reviews and recommendations; their content needs to match the actual application.
- Automated test suites should still be run after dependency installation; the browser compatibility checks above are manual and do not replace them.

## Privacy and Terms

The application includes real [Privacy Policy](frontend/src/pages/PrivacyPolicy/index.jsx) and [Terms of Service](frontend/src/pages/TermsOfService/index.jsx) pages, linked from the frontend footer and updated to reflect the actual features of CampusCart.

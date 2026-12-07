*This project has been created as part of the 42 curriculum by a-khairi, sel-hime, abismail, mlaidi.*

# CampusCart

## Description

CampusCart is a student marketplace for discovering, publishing and managing local campus listings. Users can create accounts, manage profiles and avatars, browse listings by category/campus/search/sort with pagination, publish listings with images, manage friend connections with live presence heartbeats, export their GDPR data, and monitor service health.

The backend uses Express and Prisma with PostgreSQL. The frontend uses React, Vite and Tailwind CSS. Nginx terminates HTTPS, Docker Compose starts the complete stack, and Prometheus/Grafana plus an optional ELK stack provide monitoring and log management.

## Instructions

### Prerequisites

- Docker and Docker Compose
- GNU Make
- OpenSSL
- A modern browser (Chrome is the reference browser; see Browser compatibility below for Firefox and Brave)
- `curl`
- Ports `8443`, `8080`, `5433`, `9090`, `9093`, `3001`, `9101`, `9187` and `8025` free; `make install` also needs `9200`, `5601` and `12201/udp`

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
3. creates the `kibana_system` password, the `logstash_writer` role and the `logstash_internal` user; registers the snapshot repository `campuscart-backups` and the SLM policy `logstash-snapshots`; then installs the ILM policy (which references the SLM policy, so it must come second) and the index template, so the first Logstash index is already managed;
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
| Mailpit (alert emails; GDPR emails too when `backend/.env` keeps the `.env.example` SMTP settings) | `http://127.0.0.1:8025` | none |

Everything except the application is bound to `127.0.0.1` and served over plain HTTP. The application (nginx) listens on all interfaces.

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
- Alert rules (`monitoring/prometheus/alerts.yml`): `BackendDown` (backend scrape fails for 1 min) and `HighHeapUsage` (heap above 90% for 5 min). There is no alert on the database itself.
- Firing alerts go to Alertmanager, which emails them (`monitoring/alertmanager/alertmanager.yml`) through the `mailpit` SMTP server; they are readable at `http://127.0.0.1:8025`.

### ELK

The `db`, `backend` and `nginx` containers log through the Docker `gelf` driver (UDP) to Logstash on `127.0.0.1:12201/udp`; the other containers use Docker's default `json-file` driver and are not shipped. Logstash parses nginx access lines with the `HTTPD_COMBINEDLOG` grok pattern and writes daily `logstash-YYYY.MM.dd` indices as `logstash_internal` (role `logstash_writer`: write-only on `logstash-*`).

- Retention: the ILM policy (`monitoring/elasticsearch/ilm-policy.json`) deletes an index 7 days after it is created, once the next snapshot has run.
- Archiving: the SLM policy `logstash-snapshots` (`monitoring/elasticsearch/slm-policy.json`) snapshots `logstash-*` daily at 01:30 UTC to the filesystem repository `campuscart-backups`, which is the `./snapshots` directory on the host (bind-mounted at `/snapshots`). Snapshots expire after 30 days. A run missed while the host is asleep is not caught up.
- The ILM delete phase has `wait_for_snapshot` on `logstash-snapshots`: an index is deleted only after an SLM run that started after the index entered the delete phase has succeeded. If SLM keeps failing, indices are kept and nothing alerts on it.
- `make elk-snapshots` registers the repository and the SLM policy.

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
| `make down` | Stop and remove containers outside the `elk` profile; volumes are kept. To stop ELK too: `docker compose --profile elk down` |
| `make clean` | Same as `make down` |
| `make fclean` | `docker compose down -v`: removes the database, Prometheus, Grafana and Alertmanager volumes. It runs without `--profile elk`, so the Elasticsearch, Logstash and Kibana containers and the `es_data` volume are not removed. `./backups/` and `./snapshots/` are kept |
| `make re` | `clean` then `up` |
| `make build` | Build images |
| `make ps` | List containers |
| `make logs` | Follow logs of all services |
| `make seed` | Run `prisma/seed.js` in the backend container |
| `make certs` | Regenerate the self-signed certificate |
| `make backup` | Write `backups/manual-YYYY-MM-DD-HHMMSS.dump` |
| `make restore BACKUP_FILE=<file>` | `pg_restore --clean --if-exists` into the live database. Inspect the file first ([Docs/disaster-recovery.md](Docs/disaster-recovery.md)) |
| `make elk-users`, `make elk-ilm`, `make elk-snapshots`, `make kibana-import` | Individual ELK setup steps run by `make install`; need Elasticsearch / Kibana running |

## Team Information

| Member | Login | Role | Main responsibilities |
|---|---|---|---|
| Abdelali Khairi | `a-khairi` | Product Owner / Backend | Express architecture, authentication, users, friends, presence heartbeat, API validation |
| Salah-Eddine El Himeur | `sel-hime` | Technical Lead / Backend | Prisma/PostgreSQL, products, upload backend, GDPR, search/filter/pagination |
| Abdelilah Ismaili Alaoui | `abismail` | Project Manager / DevOps | Docker Compose, nginx HTTPS, `/api/health`, `/api/status`, status page, Prometheus, Grafana, ELK, CI-oriented Make targets |
| Mohammed Laidi | `mlaidi` | Developer / Frontend | React/Vite frontend, Tailwind UI, marketplace pages, friends/GDPR UI, i18n, RTL and upload UI |

### Project Management

- Work is divided by feature area and integrated through pull requests and merge commits.
- Contributions are tracked through GitHub branches and commit history.
- Backend and frontend changes are organized by route, controller, service, Prisma model and page/component ownership.
- No chat, Socket.IO or notification module was implemented.

### Historical Contributor

Git history attributes 18 commits to `yael-bar` / `Yelbara` across multiple author metadata aliases. The work focused on an early Socket.IO chat and Contact Seller prototype, including conversation-list integration. Chat and Socket.IO are not part of the currently implemented feature set; this records the historical contribution, not an active team role.

## Technical Stack

- **Frontend:** React 18, Vite 7, React Router 7, Tailwind CSS 4, i18next, axios, Lucide icons
- **Backend:** Node.js, Express 4
- **Database:** PostgreSQL 16 with Prisma 7 ORM
- **Security:** bcrypt, HttpOnly JWT cookies, Zod validation
- **Uploads:** Multer, server-side MIME/size validation, cleanup on failed validation
- **Proxy:** nginx with HTTP-to-HTTPS redirect
- **Containers:** Docker and Docker Compose
- **Monitoring:** Prometheus, Grafana, Alertmanager (email via Mailpit), Node Exporter and PostgreSQL Exporter
- **Log management:** Elasticsearch, Logstash and Kibana

Express was chosen for its routing/controller ecosystem, while Prisma provides typed database access and migrations. PostgreSQL was chosen for relational data, constraints and reliable transactions.

## Database Schema

The Prisma schema is at [backend/prisma/schema.prisma](backend/prisma/schema.prisma). It defines:

- `User`: account credentials, profile fields, avatar, GDPR consent and `lastSeenAt` online tracking
- `Category`: category names and icons
- `Product`: seller, category, title, description, price and campus location
- `ProductImage`: image URL linked to a product
- `Friendship`: requester, addressee and `PENDING`/`ACCEPTED`/`BLOCKED` status
- `GdprRequest`: export/delete request type and status
- `DeleteToken`: temporary token used for confirmed account deletion

Main relations: a user creates products, a product belongs to a category, a product has multiple images, users send friendships, and GDPR requests belong to users (the user reference is set to null when the account is deleted, so the request record remains without a link to the user).

## Implemented Features

| Feature | Owner | Implementation |
|---|---|---|
| Registration and login | Abdelali | bcrypt password hashing, HttpOnly JWT cookies, Zod validation (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`, `/api/auth/logout`) |
| Profile and public profile | Abdelali | profile update (`PUT /api/users/me`), public profile (`GET /api/users/:id`), bio/phone/campus fields; one `/profile` page for both own and public profiles |
| Online presence | Abdelali and Mohammed | login/register and a 30 s frontend `PresenceHeartbeat` (`POST /api/auth/heartbeat`) update `lastSeenAt`; logout clears it; a user counts as online while `lastSeenAt` is recent; shown as a dot on avatars |
| Avatar management | Abdelali and Salah | multipart upload with the profile update, default icon when no avatar is set, replace/remove, and file cleanup |
| Friends | Abdelali and Mohammed | API + UI: send, accept/decline/cancel (`PUT /api/friends/requests/:id`), remove, list, and `GET /api/friends/checkisfriend/:id`; the profile button rolls back its optimistic state if the request fails |
| Products and categories | Salah | create (`POST /api/products`, with images), list (`GET /api/products`), delete (`DELETE /api/products/:id`), category list; product details are shown in a modal from the list data (no update endpoint) |
| Advanced search | Salah and Mohammed | text search on title/description, category and campus filters, price sorting, pagination (12 per page), state kept in the URL query |
| Upload UI and backend | Salah and Mohammed | images only (JPEG/PNG/WebP) for avatars and listings, client-side and Multer MIME/size validation, preview, file cleanup on failed validation and on deletion |
| GDPR export/delete | Salah and Mohammed | Account Settings: JSON download of the user's data (`GET /api/gdpr/export`) and password-confirmed deletion request (`DELETE /api/gdpr`), which emails a 15-minute link to a confirmation page (`/api/gdpr/confirm-delete`); emails are also sent after an export and after deletion |
| Health and status | Abdelilah | `/api/health`, `/api/status` with a database ping, frontend `/status` page polling every 5 s; daily automated database backup, `make backup` / `make restore` and [Docs/disaster-recovery.md](Docs/disaster-recovery.md) |
| HTTPS deployment | Abdelilah | nginx TLS, HTTP-to-HTTPS redirect and Docker Compose |
| Prometheus/Grafana | Abdelilah | `/api/metrics` with custom counters, histogram and gauges, node and PostgreSQL exporters, a provisioned 9-panel Grafana dashboard, 2 alert rules, and email delivery to Mailpit |
| ELK | Abdelilah | Elasticsearch, Logstash and Kibana with security enabled, a write-only Logstash user, a Kibana dashboard, 7-day ILM retention and daily SLM snapshots kept 30 days |
| i18n | Mohammed | English, French and Arabic resource files with matching keys (318 each), translated Privacy Policy and Terms of Service pages, backend/Multer error-code translation in `frontend/src/api/client.js`, and a language switcher; the backend GDPR confirmation HTML page and emails remain English only |
| RTL | Mohammed | `dir="rtl"` set on the document for Arabic, `HeroBanner` and legal pages updated for RTL, `rtl:rotate-180` on directional icons, and `rtl:` / logical variants across components |

## Modules

Status as of 2026-12-06, commit `f1b3af3`. "Validated" means every requirement bullet of the subject is met in the code, the automated tests pass in CI, and nothing known blocks the user-facing flow. The frontend was restructured on 2026-12-06; the full browser walkthrough of every flow has not been repeated since then.

| Module | Type | Points | Owner | Status | Evidence / what is missing |
|---|---|---:|---|---|---|
| Framework for frontend and backend | Major | 2 | Abdelali, Salah, Mohammed | Validated | React 18 frontend, Express 4 backend |
| Standard user management and authentication | Major | 2 | Abdelali, Mohammed | Validated | Profile update, avatar upload with default, friends with online status, profile page; frontend and backend tests pass in CI |
| ORM | Minor | 1 | Salah | Validated | Prisma schema, migrations and models (`backend/prisma/`) |
| Advanced search | Minor | 1 | Salah and Mohammed | Validated | Text search, category/campus filters, price sort, pagination |
| Monitoring with Prometheus and Grafana | Major | 2 | Abdelilah | Validated | Prometheus scraping 6 targets, node and PostgreSQL exporters, provisioned Grafana dashboard behind a login, 2 alert rules delivered by email |
| ELK log management | Major | 2 | Abdelilah | Validated | Elasticsearch, Logstash, Kibana with security enabled; 7-day ILM retention; daily SLM snapshots kept 30 days |
| Health check/status with backups | Minor | 1 | Abdelilah | **Not validated** | `/api/health`, `/api/status`, daily backups, `make restore` and the DR procedure work, but the `/status` page shows backend and database as "down" when the API answers `503`, because the error branch discards the response body (`frontend/src/pages/Status/index.jsx`) |
| GDPR compliance | Minor | 1 | Salah and Mohammed | **Not validated** | Export, confirmed deletion and confirmation emails are implemented in code and unit tests; the full browser flow (export → delete request → email link → confirmation) has not been run end to end |
| Additional browser support | Minor | 1 | Team | **Not validated** | The Firefox/Brave matrix below predates the 2026-12-06 frontend restructuring and did not cover uploads, friend requests or GDPR; the subject requires all features to be tested in each browser |
| Custom design system | Minor | 1 | Mohammed | Validated | Design tokens (`@theme` in `frontend/src/App.css`), 14 reusable UI components in `frontend/src/components/ui/`, `getIconStyle` icon helper, and documentation below |
| **Total** | | **11 validated / 14 claimed** | | | Validating the three "Not validated" modules above brings the project to 14 points |

### Design System

CampusCart defines its visual tokens in [frontend/src/App.css](frontend/src/App.css) using Tailwind CSS v4 `@theme`, and consumes them across all 14 reusable components and `getIconStyle` in [frontend/src/components/ui/](frontend/src/components/ui/index.js).

#### Color palette

| Token group | Tokens & hex values | Usage |
|---|---|---|
| Primary | `--color-primary-50` (`#eef2ff`), `100` (`#e0e7ff`), `600` (`#4f46e5`), `700` (`#4338ca`) | Brand actions, active pills, focus borders, links |
| Neutral | `--color-neutral-50` (`#f8fafc`) through `900` (`#0f172a`) | Page surfaces, borders, headings, body text, muted labels |
| Success | `--color-success-50` (`#f0fdf4`), `500` (`#22c55e`), `600` (`#16a34a`), `700` (`#15803d`) | Online presence indicator, success badges |
| Danger | `--color-danger-50` (`#fef2f2`), `100` (`#fee2e2`), `400` (`#f87171`), `500` (`#ef4444`), `600` (`#dc2626`), `700` (`#b91c1c`), `900` (`#7f1d1d`) | Destructive buttons, validation errors, required markers |
| Warning | `--color-warning-50` (`#fff7ed`), `500` (`#f97316`), `600` (`#ea580c`) | Accent/CTA highlight buttons |

#### Typography scale

- **Font family:** `--font-sans: 'Inter', sans-serif`
- `--text-display` (`2.25rem` / `36px`): hero and page-level display headings
- `--text-title` (`1.25rem` / `20px`): card and modal titles
- `--text-body` (`0.875rem` / `14px`): body copy, inputs, and standard buttons
- `--text-caption` (`0.75rem` / `12px`): form labels, badges, helper text, and error messages

#### Icons

Icons use `lucide-react` styled consistently via `getIconStyle(size, tone)` ([frontend/src/components/ui/Icon.jsx](frontend/src/components/ui/Icon.jsx)), enforcing standard sizes (`xs`: 12px, `sm`: 16px, `md`: 20px, `lg`: 24px, `xl`: 44px, `2xl`: 48px) and token-based `tone` colors (`inherit`, `primary`, `neutral`, `muted`, `success`, `danger`, `warning`, `white`).

#### Reusable UI components (14)

- `AuthCardLayout`: centered card shell for Sign In / Sign Up pages
- `Avatar`: user avatar with fallback icon, optional edit overlay, and online status dot
- `Badge`: status and category pill/tag label
- `Button`: multi-variant action button (`primary`, `orange`, `secondary`, `outline`, `danger`, `ghost`, `link`) with loading spinner
- `Card`: surface container with configurable padding and border radius
- `Checkbox`: accessible checkbox with label
- `EmptyState`: centered fallback block when lists are empty
- `FilterPill`: selectable filter chip with optional icon and count
- `FormError`: aligned validation error message
- `FormField`: labeled input with error/helper text and password visibility toggle
- `Modal`: accessible dialog overlay with close button and header
- `Pagination`: RTL-aware previous/current/next page controls
- `Select`: labeled dropdown selector
- `Textarea`: labeled multi-line input with error state

### Browser compatibility

Manual checks were run on 2026-11-29 with Chrome 157.0.8103.50, Firefox 160.0, and Brave 157.1.99.56. Firefox and Brave passed checks for marketplace rendering, category filtering, search, price sorting, pagination, product details, login/profile navigation, edit-profile/new-listing/account-settings modals, status and legal pages, French and Arabic language switching, and a 390px mobile-sized viewport with no horizontal overflow. The Chrome reference check also covered marketplace filtering/search/sort/pagination, language switching, responsive layout, and signup.

No browser-specific rendering or interaction defects were found in these flows, so no browser-specific source changes were needed. Safari, Edge, and physical mobile devices were not tested. Brave shares Chromium's browser engine with Chrome; Firefox provides the additional Gecko-engine check. The browser sessions used a temporary local HTTP bridge because the local nginx certificate is self-signed, so these checks do not validate browser TLS trust. These checks predate the 2026-12-06 frontend restructuring and did not cover image upload, friend requests or the GDPR flow; they must be repeated on the current code before this module can be claimed.

### Modules not claimed

- **Multiple languages:** EN/FR/AR resource files have matching keys (318 each), legal pages and backend error codes are translated in the frontend, and a switcher exists; the backend GDPR deletion confirmation HTML page and emails remain English only.
- **RTL support:** Arabic switches the document to `dir="rtl"`, `HeroBanner` and legal pages follow document direction, directional icons rotate in RTL, and components use `rtl:` / logical variants; full live browser walkthrough across every page is pending.
- **File upload and management:** image upload, preview, client and server MIME/size validation and deletion exist, but only images are accepted (the subject asks for multiple file types) and there is no upload progress indicator.
- **2FA:** not implemented (backend TOTP code was removed on 2026-12-06).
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
- The `/status` page shows every service as "down" when `/api/status` returns `503` (database unreachable), instead of showing the backend as up; the API response itself is correct.
- nginx resolves the `backend` upstream once at startup; if the backend container is recreated alone, run `docker compose restart nginx`.
- The nginx HTTP-to-HTTPS redirect is hardcoded to port `8443`, so changing `NGINX_HTTPS_PORT` breaks the redirect.
- Alerts are delivered only to the local Mailpit inbox. `HighHeapUsage` compares V8 used heap to the current heap size, which is often above 90%, so it fires without real memory pressure. There is no database-down alert.
- Grafana, Kibana, Prometheus and Alertmanager are plain HTTP, reachable only on `127.0.0.1`; Prometheus and Alertmanager have no login.
- The TLS certificate is self-signed, because no certificate authority issues certificates for `localhost`; browsers show a warning.
- CI runs `make up`, so ELK is not tested in CI.
- Only the `db`, `backend` and `nginx` containers ship logs to ELK, over UDP: log lines are lost if Logstash is down.
- Elasticsearch stops allocating shards above 90% disk use, so a full disk puts the cluster in a red state; `docker builder prune` is part of the runbook.
- Database dumps and log snapshots are stored on the same host as the services. Uploaded images (`backend/uploads/`) are not backed up.
- `backend/prisma/seed.js` is empty, so `make seed` does not create demo data; a fresh database has no listings.
- The browser compatibility checks above are manual and predate the 2026-12-06 frontend changes.

## Privacy and Terms

The application includes real [Privacy Policy](frontend/src/pages/PrivacyPolicy/index.jsx) and [Terms of Service](frontend/src/pages/TermsOfService/index.jsx) pages, linked from the frontend footer and updated to reflect the actual features of CampusCart.

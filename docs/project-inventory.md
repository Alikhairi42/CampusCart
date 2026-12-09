# CampusCart — Project Inventory

Snapshot: commit `02fe6e2` on branch `main`, read on 2026-12-08. Live values (containers, Elasticsearch, Prometheus) were read from the running stack on the author's laptop on that day.
Purpose: a source of facts for rewriting `README.md` and the Privacy Policy. Secret values are redacted. Only variable names and the files that define them are given.

---

# PART A — README facts

## A1. Identity

| Item | Value | Source |
|---|---|---|
| Product name | CampusCart | `README.md`, `frontend/src/i18n/*.json` |
| What it is | A marketplace for students of 42 campuses in Morocco (Khouribga, Benguerir, Tetouan, Rabat), built for the 42 ft_transcendence project | `backend/prisma/schema.prisma` (enum `Campus`), `README.md` |
| Repository | https://github.com/kirkl9tall/transcendence (default branch `main`) | `git remote -v` |
| Team (current README) | a-khairi (PO / Backend), sel-hime (Tech Lead / Backend), abismail (PM / DevOps), mlaidi (Dev / Frontend) | `README.md` |
| Required first line | `*This project has been created as part of the 42 curriculum by a-khairi, sel-hime, abismail, mlaidi.*` | `README.md` line 1 |
| Former contributor | `yael-bar` / `Yelbara`: 18 commits across all refs, 16 of them on `main`. Not in the team table. | `git shortlog` |
| Subject version | ft_transcendence v21.2 | the subject PDF |

Stack:

| Layer | Technology | Source |
|---|---|---|
| Frontend | React 18, Vite 7, Tailwind CSS 4 (`@theme` tokens), axios, i18next with `i18next-browser-languagedetector` (en / fr / ar) | `frontend/package.json`, `frontend/src/App.css` |
| Backend | Node 20 (`node:20-alpine`), Express 4, Prisma 7 with `@prisma/adapter-pg`, Zod, bcrypt, jsonwebtoken, multer, file-type, nodemailer, prom-client | `backend/package.json`, `backend/Dockerfile` |
| Database | PostgreSQL 16 (`postgres:16-alpine`) | `docker-compose.yaml` |
| Proxy | nginx (`nginx:alpine`, not pinned), self-signed TLS | `nginx/Dockerfile`, `nginx/nginx.conf` |
| Monitoring | Prometheus v3.5.0, Alertmanager v0.28.1, Grafana 11.6.0, node-exporter v1.9.1, postgres-exporter v0.17.1, cAdvisor `latest` | `docker-compose.yaml` |
| Logging | Elasticsearch, Logstash and Kibana 8.17.0 (compose profile `elk`) | `docker-compose.yaml` |
| Mail (dev) | Mailpit `axllent/mailpit:latest` (v1.34.1 running) | `docker-compose.yaml` |

2FA was removed. Commit `f23f4ab` removed it, along with the `otplib` and `qrcode` libraries. Migration `backend/prisma/migrations/20261206175000_remove_two_factor_fields` drops the columns.

## A2. Modules claimed

Taken from the modules table in `README.md` ("Status as of 2026-12-06, commit f1b3af3"):

| Module | Type | Pts | README status |
|---|---|---|---|
| Use a framework for frontend and backend | Major | 2 | Validated |
| Standard user management and authentication | Major | 2 | Validated |
| Use an ORM | Minor | 1 | Validated |
| Advanced search | Minor | 1 | Validated |
| Monitoring (Prometheus + Grafana) | Major | 2 | Validated |
| Log management (ELK) | Major | 2 | Validated |
| Custom design system | Minor | 1 | Validated |
| Health check, status page and automated backups | Minor | 1 | Not validated |
| GDPR compliance | Minor | 1 | Not validated |
| Support for additional browsers | Minor | 1 | Not validated |
| **Total** | | | **11 validated / 14 claimed** |

Other documents disagree:
- `readme_team.md` says **12 / 14** validated, and says Health, Browsers and others PASS. It was last changed in `f23f4ab` (2026-12-06) and is stale.
- `ROADMAP_16_POINTS.md` targets 16 points (14 required + 2 buffer).

## A3. Services

Defined in `docker-compose.yaml`.

| Service | Image / build | Profile | Host port (bind) | Volumes | Healthcheck | Restart | Logging |
|---|---|---|---|---|---|---|---|
| db | `postgres:16-alpine` | default | `127.0.0.1:5433→5432` | `db_data` | `pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}` (5s / 5s / 10) | unless-stopped | gelf |
| db-backup | `postgres:16-alpine`, entrypoint `sh /backups/backup.sh` | default | none | `./backups:/backups` | none | unless-stopped | json-file (default) |
| backend | build `./backend` | default | none (`expose: 3000`) | `./backend/uploads:/app/uploads` | `wget -qO- http://localhost:3000/api/health` (10s / 5s / 5, start 15s) | (see note) | gelf |
| nginx | build context `.`, `nginx/Dockerfile` | default | `${NGINX_HTTPS_PORT:-8443}:443`, `${NGINX_HTTP_PORT:-8080}:80`, **bound to all interfaces** | `nginx.conf:ro`, certs `:ro` | `wget -qO- --no-check-certificate https://127.0.0.1/` | (see note) | gelf |
| prometheus | `prom/prometheus:v3.5.0` | default | `127.0.0.1:9090` | `prometheus_data`, `prometheus.yml`, `alerts.yml` | none | (see note) | — |
| alertmanager | `prom/alertmanager:v0.28.1` | default | `127.0.0.1:9093` | `alertmanager_data` | none | (see note) | — |
| grafana | `grafana/grafana:11.6.0` | default | `127.0.0.1:3001→3000` | `grafana_data`, provisioning, dashboards (ro) | none | **none** | — |
| node-exporter | `prom/node-exporter:v1.9.1`, `pid: host` | default | `127.0.0.1:9101→9100` | `/:/host:ro,rslave` | none | (see note) | — |
| postgres-exporter | `postgres-exporter:v0.17.1` | default | `127.0.0.1:9187` | — | none | (see note) | — |
| cadvisor | `gcr.io/cadvisor/cadvisor:latest` | default | `127.0.0.1:8085→8080` | `/`, `/var/run`, `/sys`, `/var/lib/docker/`, `/dev/disk/` (all ro) | from the image | unless-stopped | — |
| mailpit | `axllent/mailpit:latest` | default | `127.0.0.1:8025` (web UI only; SMTP 1025 is internal) | — | from the image (`/mailpit readyz`) | unless-stopped | — |
| elasticsearch | `elasticsearch:8.17.0` | elk | `127.0.0.1:9200` | `es_data`, `./snapshots:/snapshots` | `curl -sf -u elastic:$${ELASTIC_PASSWORD} http://localhost:9200/_cluster/health` (10s / 5s / 10, start 60s) | (see note) | — |
| kibana | `kibana:8.17.0` | elk | `127.0.0.1:5601` | — | `curl -sf http://localhost:5601/api/status` (start 90s) | (see note) | — |
| logstash | `logstash:8.17.0` | elk | `127.0.0.1:12201/udp` | pipeline mount | `curl -sf http://localhost:9600` (start 90s) | (see note) | — |

Notes:
- "(see note)": I confirmed `unless-stopped` explicitly only for db, db-backup, cadvisor and mailpit. I confirmed that Grafana has **no** restart policy. The others are listed under UNVERIFIED.
- No service sets CPU or memory limits.
- Named volumes: `db_data`, `prometheus_data`, `grafana_data`, `alertmanager_data`, `es_data`.
- **Service count:** `docker compose config --services` gives **11** with the default profile and **14** with `--profile elk`.

Elasticsearch settings: `discovery.type: single-node`, `path.repo: /snapshots`, `node.store.allow_mmap: "false"`, `xpack.security.enabled: "true"`, `xpack.security.http.ssl.enabled: "false"`, `ES_JAVA_OPTS: -Xms512m -Xmx512m`.
Logstash settings: `LS_JAVA_OPTS: -Xms256m -Xmx256m`, `LOGSTASH_USER: logstash_internal`, `XPACK_MONITORING_ENABLED: "false"`.
Grafana settings: `GF_SECURITY_ADMIN_USER: admin`, `GF_AUTH_ANONYMOUS_ENABLED: "false"`.

## A4. Environment variables

There are two env files:
- **root `.env`**: copied from `.env.example`. It is loaded by the `makefile` (`include .env` / `export`) and by compose for the `db` and `db-backup` services (`env_file: .env`).
- **`backend/.env`**: copied from `backend/.env.example`. It is loaded by the `backend` service (`env_file: backend/.env`).

`.dockerignore` and `backend/.dockerignore` both exclude `.env`, so env files are not built into the images.

| Name | Defined in | Read by | Notes |
|---|---|---|---|
| POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB | `.env.example` | compose (db, db-backup, postgres-exporter `DATA_SOURCE_NAME`), `backups/backup.sh`, `makefile` backup/restore | secret: POSTGRES_PASSWORD |
| DATABASE_URL | `.env.example`, `backend/.env.example` | `backend/src/config/prisma.js`, `backend/prisma.config.js` | secret |
| DIRECT_URL | `backend/.env.example` | `backend/prisma.config.js` | secret |
| DOCKER | `backend/.env.example` (`false`); compose sets `DOCKER: true` | `backend/src/config/prisma.js` | |
| JWT_SECRET | `.env.example`, `backend/.env.example` | `backend/src/services/auth.service.js`, `backend/src/middleware/auth.js` | secret |
| JWT_EXPIRES_IN | `.env.example`, `backend/.env.example` (`JWT_EXPIRES_IN = 1h`) | `auth.service.js` | value in the running container: `1h` |
| PORT | both | `backend/src/server.js` | `3000` |
| PUBLIC_BASE_URL | both (`https://localhost:8443`) | `backend/src/controllers/gdpr.controller.js` | builds the deletion link |
| SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM | `backend/.env.example` (`mailpit`, `1025`, a gmail address, empty, `no-reply@transcendence.local`) | `backend/src/services/email.service.js` (defaults in code: `smtp.gmail.com`, `465`) | secret: SMTP_PASS. **The local `backend/.env` uses `smtp.gmail.com:465` with real credentials.** |
| GRAFANA_ADMIN_PASSWORD | `.env.example` | compose (`:?` = required) | secret |
| NGINX_HTTPS_PORT, NGINX_HTTP_PORT | `.env.example` | compose (defaults 8443 / 8080) | |
| ELASTIC_PASSWORD | `.env.example` | compose, `makefile` | secret |
| KIBANA_PASSWORD | `.env.example` | compose, `makefile` elk-users | secret |
| KIBANA_ENCRYPTION_KEY | `.env.example` | compose (`XPACK_SECURITY_ENCRYPTIONKEY`) | secret. **`.env.example` commits a concrete value.** |
| LOGSTASH_PASSWORD | `.env.example` | compose, `monitoring/logstash/logstash.conf`, `makefile` | secret |
| BACKUP_FILE | command line | `makefile` restore | |

Declared but **not read by any code**:
- `NODE_ENV`, `FRONTEND_URL`, `SEED_ON_START`, `DB_PORT`.
- `BCRYPT_ROUNDS`: the bcrypt cost is hardcoded to `10`.
- `MAX_UPLOAD_MB`, `UPLOAD_DIR`.
- `AI_SERVICE_URL` (in `backend/.env.example`).
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`: present only in the local root `.env`.
- `TEMP_2FA_SECRET`: present only in the local `backend/.env`.

The frontend reads no env vars (there is no `import.meta.env`).

Because of `env_file: .env`, the `db` container receives the whole root `.env`, **including `JWT_SECRET`**.

## A5. Makefile (`makefile`)

The file starts with `include .env` and `export`. `make` therefore fails if the root `.env` is missing.

`install`, verbatim:

```make
install: certs
	docker compose --profile elk up -d --build --wait elasticsearch
	$(MAKE) elk-users
	$(MAKE) elk-snapshots 
	$(MAKE) elk-ilm
	docker compose --profile elk up -d --build --wait
	@echo "waiting for kibana..."
	@until curl -sfu "elastic:$(ELASTIC_PASSWORD)" http://127.0.0.1:5601/api/status -o /dev/null; do sleep 5; done
	$(MAKE) kibana-import
	docker compose restart nginx
	@echo "ready: https://localhost:8443"
```

Other targets:

| Target | Does |
|---|---|
| certs | `sh nginx/certs/generate-certs.sh`. Regenerates the certificate on every run. openssl, rsa:2048, 365 days, CN=localhost. |
| up | certs → `docker compose up --build -d --wait` → `docker compose restart nginx` (no ELK) |
| down, clean | `docker compose down` (no `--profile elk`, so ELK containers are not stopped) |
| fclean | `docker compose down -v` (no `--profile elk`, so `es_data` survives) |
| re | clean up |
| ci | certs up |
| logs, build, ps | compose wrappers |
| seed | `docker compose exec backend node prisma/seed.js`. **`backend/prisma/seed.js` is 0 bytes.** |
| kibana-import | POST `/api/saved_objects/_import?overwrite=true` with `monitoring/kibana/dashboards.ndjson` |
| elk-users | sets the `kibana_system` password; creates role `logstash_writer` (cluster: `manage_index_templates`, `monitor`; indices `logstash-*`: `write`, `create`, `create_index`, `view_index_metadata`); creates user `logstash_internal` |
| elk-snapshots | `chown -R 1000:0 /snapshots` (as root in the ES container); PUT `_snapshot/campuscart-backups` `{"type":"fs","settings":{"location":"/snapshots"}}`; PUT `_slm/policy/logstash-snapshots` |
| elk-ilm | PUT `_ilm/policy/logstash-policy` and `_index_template/logstash` |
| backup | `docker compose exec -T db pg_dump -U "$$POSTGRES_USER" -d "$$POSTGRES_DB" -F c > backups/manual-$$(date +%F-%H%M%S).dump` |
| restore | `@test -f "$(BACKUP_FILE)"`, then `pg_restore ... --clean --if-exists < $(BACKUP_FILE)` |

`.PHONY` does not list `backup` or `ci`.

## A6. Architecture

Request path: browser → nginx (:8443 TLS) → either the static SPA, or `backend:3000` for `/api/` and `/uploads/` → PostgreSQL `db:5432`.

`nginx/nginx.conf`:
- `upstream backend { server backend:3000; }`
- **Server on :80**: `return 301 https://$host:8443$request_uri;` (port 8443 is hardcoded and ignores `NGINX_HTTPS_PORT`).
- **Server on :443 ssl**: `selfsigned.crt` / `selfsigned.key`; `client_max_body_size 30M`.

| Location | Type | Action |
|---|---|---|
| `~* ^/api/+metrics` | case-insensitive regex | `return 404` (hides Prometheus metrics from the public) |
| `/api/` | prefix | `proxy_pass` to backend, with `Host`, `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto` |
| `/uploads/` | prefix | `proxy_pass` to backend (express.static, **no access control**) |
| `/` | prefix | `root /usr/share/nginx/html`; `try_files $uri $uri/ /index.html` |

- The config sets no `log_format` or `access_log`. The default `combined` format goes to stdout, and the error log goes to stderr.
- Frontend build (`nginx/Dockerfile`): stage 1 is `node:20-alpine` (`npm ci`, `npm run build` in `frontend/`). Stage 2 is `nginx:alpine`, which copies `/app/dist` to `/usr/share/nginx/html`.
- Backend container startup: `backend/Dockerfile` (`node:20-alpine`, `npm ci`, `prisma generate`, `EXPOSE 3000 5556`) runs `docker-entrypoint.sh`, which does:
  1. `npx prisma migrate deploy` (10 migrations)
  2. `node add_category.js` (seeds the categories books, electronics, phones, clothes, shoes, with `skipDuplicates`)
  3. `exec node src/server.js`
- Frontend routes: `/`, `/marketplace` (→ `/`), `/profile`, `/profile/:id`, `/friends`, `/signin`, `/signup`, `/privacypolicy`, `/termsofservice`, `/status`.
- Design system: tokens in the `@theme` block of `frontend/src/App.css` (primary, neutral, success, danger, warning; text-display, title, body, caption); `Icon.jsx` `getIconStyle(size, tone)`. `components/ui` contains 0 raw colours; the rest of `src` contains 149.

## A7. Observability

**Prometheus** (`monitoring/prometheus/prometheus.yml`):
- `scrape_interval: 5s`, `evaluation_interval: 15s`; Alertmanager at `alertmanager:9093`.
- Jobs: backend (`backend:3000`, `metrics_path: /api/metrics`), node, postgres, prometheus, alertmanager, grafana, cadvisor.
- Retention is not configured, so the default applies (live flag `storage.tsdb.retention.time=15d`).
- **Live: 6 targets up; the `cadvisor` job is not loaded.**

**Application metrics** (`backend/src/config/metrics.js`):
- `http_requests_total` (counter: method, route, status)
- `http_request_duration_seconds` (histogram, buckets 0.01, 0.05, 0.1, 0.3, 0.5, 1, 2)
- `campuscart_users_total`, `campuscart_products_total` (gauges)
- `collectDefaultMetrics()`

**Alerts** (`monitoring/prometheus/alerts.yml`, group `backend`):
- `BackendDown`: `up{job="backend"} == 0`, for 1m, critical.
- `HighHeapUsage`: heap used / total > 0.9, for 5m, critical.

**Alertmanager** (`monitoring/alertmanager/alertmanager.yml`): email via `mailpit:1025`, from `alerts@campuscart.local` to `team@campuscart.local`, `smtp_require_tls: false`. Alerts stay inside Mailpit and are never delivered externally.

**Grafana**:
- Datasource Prometheus (uid `prometheus`), file-provisioned.
- Dashboard `monitoring/grafana/dashboards/backend-overview.json` has 9 panels: "Backend up", "busy the backend_is", "campuscart_Users", "Products", "CPU_usage", "Backend memory", "p95 latency", "Requests per second", "Responses by status".
- Its dashboard title field is "Requests per second".

**ELK**:
- `monitoring/logstash/logstash.conf`: input `gelf { port => 12201 }`. The filter applies grok `%{HTTPD_COMBINEDLOG}` only when `[container_name] == "transcendence-nginx-1"`. Output index `logstash-%{+YYYY.MM.dd}`, user `${LOGSTASH_USER}`.
- Containers shipping logs (gelf to `udp://127.0.0.1:12201`): **db, backend, nginx**. Other containers log to Docker json-file only.
- Kibana (`monitoring/kibana/dashboards.ndjson`): index pattern `logstash-*`; saved searches "backend logs" and "all_containers"; dashboard "CampusCart logs" with 3 Lens panels (by container, by status code, by URL).
- **Live cluster status: RED.** The disk is at 90% (233G total, 23G free), so index `logstash-2026.12.08` is unassigned.

**Health**: `GET /api/health` (used by the healthcheck), `GET /api/status`, and the `/status` page in the frontend.

## A8. Backup

`backups/backup.sh`, verbatim:

```sh
#!/bin/sh
sleep 60 # waiting for migrations to complet
while true; do
  FILE="/backups/campuscart-$(date +%F-%H%M%S).dump"
  TMP="$FILE.tmp" # tmp to test fails first (empty ectt.)

  if pg_dump -h db -U "$POSTGRES_USER" -d "$POSTGRES_DB" -F c -f "$TMP"; then
    mv "$TMP" "$FILE"
    echo "wrote $FILE"
  else
    rm -f "$TMP"
    echo "backup FAILED at $(date)" >&2
  fi
  find /backups -name '*.dump' -mtime +7 -delete
  sleep 86400
done
```

- Frequency: once every 24 h, timed from container start (not a fixed clock time). The first dump runs 60 s after start.
- Retention: files `*.dump` with mtime greater than 7 days are deleted (`find -mtime +7` means 8 full days or more). This also deletes the `manual-*.dump` files that `make backup` writes into the same folder.
- Format: `pg_dump -F c` (custom format). **Not encrypted.** Stored on the same host in `./backups/`, owned by root.
- **Git tracks `backups/campuscart-2026-12-05-213707.dump`** (added in `849d3b7`). It stays in git history even if deleted later.
- Restore: `make restore BACKUP_FILE=...`. The procedure is in `Docs/disaster-recovery.md`. That document states that uploads (`backend/uploads`) are **not** backed up.
- Elasticsearch logs are backed up separately by SLM (see B4).

## A9. How to run

Prerequisites: Docker and Docker Compose. The repo pins no version; the dev machine runs Docker 29.8.2 and Compose 5.5.1. Also needed: `make`, `openssl` (certificates), and `curl` (install target).

```sh
git clone https://github.com/kirkl9tall/transcendence && cd transcendence
cp .env.example .env                    # fill the secrets
cp backend/.env.example backend/.env    # fill the secrets
make install     # full stack including ELK
# or: make up    # without ELK
```

| URL | What |
|---|---|
| https://localhost:8443 | app (self-signed certificate, so the browser shows a warning) |
| http://localhost:8080 | redirects to 8443 |
| http://127.0.0.1:3001 | Grafana (user `admin`) |
| http://127.0.0.1:9090 | Prometheus |
| http://127.0.0.1:9093 | Alertmanager |
| http://127.0.0.1:5601 | Kibana (user `elastic`) |
| http://127.0.0.1:8025 | Mailpit |

- No `/etc/hosts` entry is needed.
- `vm.max_map_count` does not need changing (`node.store.allow_mmap: "false"`).
- Elasticsearch turns RED when disk use passes 90%.
- `make seed` loads nothing (`seed.js` is empty).

---

# PART B — Privacy Policy facts

## B1. Personal data in the database (`backend/prisma/schema.prisma`)

| Table | Field | Required | Shown publicly? |
|---|---|---|---|
| User | id (uuid) | yes | yes (in URLs `/profile/<id>`) |
| User | email (unique, varchar 255) | yes | **no** (owner only) |
| User | passwordHash (bcrypt, cost 10) | yes | no |
| User | username (unique, varchar 30) | yes | yes |
| User | firstName, lastName (varchar 50) | yes | yes (public profile `GET /api/users/:id`) |
| User | phone (varchar 20) | backend: optional; **frontend: required** (`useSignUpForm.js:44-45`) | **no** (owner only) |
| User | avatarUrl | optional | yes |
| User | bio (≤250 on update) | optional | yes |
| User | campus (enum) | optional | yes |
| User | lastSeenAt | set by heartbeat | raw value on `GET /api/products` (seller) and to friends; `isOnline` on the profile |
| User | gdprConsentAt | set at registration | no |
| User | createdAt, updatedAt | auto | createdAt yes (profile) |
| Product | sellerId, title, description, price, location (campus), categoryId, timestamps | — | yes |
| ProductImage | url (file under `/uploads/`) | — | yes, and anyone with the URL can fetch the file |
| Friendship | requesterId, addresseeId, status (PENDING / ACCEPTED / BLOCKED) | — | parties only (auth required) |
| GdprRequest | userId (nullable, `onDelete: SetNull`), requestType (EXPORT / DELETE), status, createdAt, completedAt | — | no |
| DeleteToken | userId (unique, **no FK**), token (SHA-256 hash, varchar 64), expiresAt (+15 min), createdAt | — | no |

Registration validation (`backend/src/validators/`):
- email is lowercased;
- password ≥ 8 characters, with one uppercase letter and one digit;
- username 3–30 characters;
- first and last name 2–50 characters;
- phone `^\d{10,15}$` or empty;
- `gdprConsent` must be literally `true`.

The `validate` middleware replaces `req.body` with Zod's parsed output, so unknown keys (e.g. `avatarUrl` at registration) are dropped.

Uploads (`backend/src/middleware/upload.js`):
- jpeg, png or webp only, checked by content with `file-type`;
- 5 MB per file, at most 6 files;
- stored on disk in `backend/uploads`. That folder is empty at this snapshot.

## B2. Authentication and session

- Login issues a JWT signed with `JWT_SECRET`. Payload: `{ userId, email, purpose: "ACCESS" }` plus `iat` and `exp`. Expiry: `JWT_EXPIRES_IN` = `1h`. (`backend/src/services/auth.service.js`)
- The JWT is stored in a cookie (see B3). `backend/src/middleware/auth.js` reads `req.cookies.token`.
- Passwords: `bcrypt.hash(password, 10)`.
- Presence: the frontend sends `POST /api/auth/heartbeat` every 30 s. The user counts as online if `lastSeenAt` is within 64 000 ms (`PRESENCE_TIMEOUT_MS`). Logout sets `lastSeenAt = null`.
- There is no 2FA, OAuth or third-party login.

## B3. Cookies and browser storage

| Name | Type | Set by | Content | Lifetime | Flags |
|---|---|---|---|---|---|
| `token` | cookie | backend (login / register) | JWT (contains user id and email) | session cookie (no maxAge); the JWT inside expires after 1 h | `httpOnly`, `secure`, `sameSite: "strict"`, `path: "/"` |
| `campuscart_has_session` | localStorage | `frontend/src/context/AuthContext.jsx:6-24` | `'1'` | until logout or cleared | — |
| `i18nextLng` | localStorage | `i18next-browser-languagedetector` | chosen language | persistent | library default (see UNVERIFIED) |

The `token` cookie is cleared on logout and on account-deletion confirmation.
There are no analytics, tracking, or third-party cookies. The frontend loads no external scripts or fonts.

## B4. Logs

**nginx access log**: default `combined` format, shipped by gelf → Logstash → Elasticsearch. Each request stores:
- `source.address`: client IP. Live data contains only `127.0.0.1` (healthcheck) and `172.19.0.1` (the Docker gateway), so locally nginx sees the gateway, not the real client IP.
- timestamp
- `http.request.method`, `url.original` (**full path and query string**), `http.version`
- `http.response.status_code`, `http.response.body.bytes`
- referrer
- `user_agent.original`
- `message` (the whole raw line)
- container_name / id, image_name / id, command, tag, level, source_host, host, created

What this means for personal data:
- URLs include `/profile/<uuid>`.
- URLs include **`/api/gdpr/confirm-delete?token=<plaintext token>`**. No such line has been logged yet.
- Live counts: nginx 5101 lines, db 95, backend 45.

**Backend logs** (`console.log` / `console.error`):
- Full error objects are logged in `auth.controller.js:52,87,115,133`, `user.controller.js`, `user.service.js`, `friend.controller.js`, `product.controller.js`, `gdpr.service.js:25,99,102`, `upload.js:60`, `validate.js:11` and others.
- `email.service.js:26` logs the message id. `email.service.js:29` logs the SMTP `error.message` and code.
- No statement logs email addresses or request bodies directly. A live search found no email addresses in the db or backend logs.

**PostgreSQL logs**: shipped to Elasticsearch through gelf (95 lines).

**Retention**:

| Where | Window | Source |
|---|---|---|
| Elasticsearch `logstash-*` | ILM `logstash-policy`: hot; **delete at `min_age: "7d"`**, after `wait_for_snapshot` (policy `logstash-snapshots`) | `monitoring/elasticsearch/ilm-policy.json`, `index-template.json` (`index.lifecycle.name: logstash-policy`, `number_of_replicas: 0`) |
| ES snapshots (`./snapshots/` on the host) | SLM `logstash-snapshots`: daily at `0 30 1 * * ?` (01:30), indices `logstash-*`, **`expire_after: "30d"`**. `include_global_state` is the default (true), so the snapshots also contain `.security-7` (ES users and password hashes) and the Kibana indices. | `monitoring/elasticsearch/slm-policy.json` |
| Docker json-file logs (db-backup, prometheus, grafana, etc.) | no rotation configured; kept until the container is removed | `docker-compose.yaml` |
| Docker gelf containers | `docker logs` does not keep their logs locally | Docker gelf driver (see UNVERIFIED) |
| Prometheus metrics (no personal data; route labels only) | 15 days | live flag |

In practice, an access-log line stays **up to about 7 days in Elasticsearch and up to about 30 more days in snapshots**. Live snapshots: 2026.12.05, .06, .07 (all SUCCESS). Live indices: 2026.12.05 (128 docs), .06 (1679), .07 (3434), .08 (unassigned).

## B5. Backups

- What: a full `pg_dump` of the database, covering every table in B1 including email, phone, passwordHash and DeleteToken.
- Where: `./backups/` on the same host. There is no off-site copy and **no encryption**.
- Window: daily; files older than 7 days are deleted (up to about 8 days). One dump is **tracked in git** (`backups/campuscart-2026-12-05-213707.dump`), so its data stays in the git history permanently.
- When an account is deleted, it **stays in existing dumps until they expire** (up to about 8 days), and in the git-tracked dump indefinitely.
- Uploaded images are not backed up.

## B6. Third parties

| Who | What is sent | When | Source |
|---|---|---|---|
| Gmail SMTP (`smtp.gmail.com:465`) | recipient email address, subject, body (export notice, deletion link, deletion confirmation) | GDPR export, delete request, delete confirmation | the code default in `backend/src/services/email.service.js` **and** the local `backend/.env`. `backend/.env.example` points to Mailpit (internal). |
| Mailpit (local container) | same emails, plus Alertmanager alerts | when `SMTP_HOST=mailpit` | `docker-compose.yaml`, `monitoring/alertmanager/alertmanager.yml` |

There are no analytics, CDN, external fonts, payment providers or OAuth providers.
`AI_SERVICE_URL` is declared but unused. No AI service exists in compose or in the code.

## B7. User rights and what deletion leaves behind

**Access / portability**: `GET /api/gdpr/export` (auth required) returns JSON, downloaded as `campuscart_data.json` from SettingsModal.
- Included: id, email, username, firstName, lastName, avatarUrl, bio, phone, campus, gdprConsentAt, createdAt, products with images.
- **Not included**: friendships, lastSeenAt, updatedAt, gdprRequests.
- Side effects: creates a GdprRequest row `EXPORT / COMPLETED` and sends an email "Exporting Data".

**Rectification**: profile update allows campus, phone, firstName, lastName, bio, and removing the avatar. The code does not allow changing email or username (see UNVERIFIED).

**Erasure**, step by step:
1. `DELETE /api/gdpr` with the password (DeleteAccountModal). The server creates a 32-byte hex token, stores its SHA-256 hash, sets expiry to +15 min, and emails the link `${PUBLIC_BASE_URL}/api/gdpr/confirm-delete?token=<plaintext>`. If the email fails, the request is marked FAILED and the server returns 503.
2. `GET /api/gdpr/confirm-delete` shows a confirmation form. `POST` runs a single transaction: GdprRequest → COMPLETED, DeleteToken deleted, `user.delete`.
3. Cascades delete products, product_images and friendships. The server deletes avatar and product image files from disk, then sends a "Deleting Account" email and clears the cookie.

**What remains after deletion**:

| Residue | How long |
|---|---|
| `GdprRequest` rows with `userId = NULL` (type, status, timestamps) | indefinitely |
| nginx access log lines (IP, user agent, `/profile/<uuid>`, deletion token URL) | up to 7 days in ES, plus 30 days in snapshots |
| DB dumps in `./backups/` | up to about 8 days; indefinitely in the git-tracked dump |
| Emails sent through Gmail | outside the project's control |
| `localStorage` (`campuscart_has_session`, `i18nextLng`) | on the user's device until cleared |

Privacy Policy text versus code (`frontend/src/i18n/{en,fr,ar}.json`, keys `legal.privacy.*`):
- It says the phone number is visible on the public profile. **False**: it is visible to the owner only.
- It says the phone is "required at registration". The frontend requires it, the backend does not.
- It says server access logs are "kept short-term". Actually: 7 days in ES plus 30 days in snapshots.
- It does not mention database backups or Gmail.
- Contact `privacy@campuscart.local` is not a reachable address.
- Dated "1 December 2026".

---

# UNVERIFIED

1. **The prompt was truncated** at "Be specific about the retention windows, because that is exactly what the policy has to". Any instruction after that point was not received.
2. **Output path**: no `docs/` folder existed; `Docs/` (capital D) does. I created `docs/` as asked. On case-insensitive filesystems (macOS, Windows) `docs/` and `Docs/` clash. Consider moving the file to `Docs/project-inventory.md`.
3. **Restart policies** of backend, nginx, prometheus, alertmanager, node-exporter, postgres-exporter and the ELK services: not re-checked line by line for this document. Only db, db-backup, cadvisor and mailpit (unless-stopped) and Grafana (none) were confirmed.
4. **`i18nextLng` in localStorage** is the library's default behaviour. The project sets no detection config, and I did not observe it in a browser.
5. **SMTP error messages** (`email.service.js:29`) may include the recipient address. Not tested.
6. **Real client IP for remote users**: locally nginx logs the Docker gateway (`172.19.0.1`). What it logs for a client on another machine was not tested.
7. **Elasticsearch is RED** (disk 90%). Logs since 2026-12-08 00:00 are probably not stored, and tonight's 01:30 SLM snapshot will probably fail. Also, `wait_for_snapshot` will block deletion of indices whose snapshot did not happen, which would stretch the 7-day window.
8. **The Prometheus `cadvisor` job is in the file but not loaded live.** Prometheus needs a restart or reload.
9. **gelf and `docker logs`**: the claim that gelf-driven containers keep no local copy depends on Docker's dual-logging cache, which I did not check on this daemon.
10. **Unpinned images**: `gcr.io/cadvisor/cadvisor:latest`, `axllent/mailpit:latest`, `nginx:alpine`. Versions can change between builds.
11. **Module status**: README (11/14) and `readme_team.md` (12/14) disagree. Neither has been confirmed by an evaluator.
12. **Status page regression**: `frontend/src/pages/Status/index.jsx:12-14` uses `.catch(() => setStatus({}))`, which hides errors. Not tested in a browser.
13. **`frontend/src/pages/ConfirmDelete/index.jsx` is an empty file** and has no route. Deletion confirmation is served by backend HTML instead.
14. **`DeleteToken.userId` has no foreign key.** It is cleaned inside the deletion transaction, but expired, unused tokens are never purged by any job I found.
15. **Email or username change**: not found in the update validator. I did not search for a separate endpoint exhaustively.
16. **Phone required or optional**: the backend and frontend disagree. The policy must pick one.
17. **Gmail on the dev machine**: the local `backend/.env` sends real email through Gmail, while `backend/.env.example` says Mailpit. Which one the evaluation machine will use is unknown.
18. **Leftover Docker volumes** (`transcendence_es_snapshots`, `transcendence_db_backups`, `transcendence_uploads_data`) exist on the host but are not in the compose file. Their contents were not inspected.
19. **Backup timing**: the "every 24 h" cycle drifts with container restarts. No fixed backup time can be stated.
20. **Local jest tests** fail locally ("Cannot find module 'multer'", stale `node_modules`). CI was reported passing but was not re-run for this snapshot.

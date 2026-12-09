*This project has been created as part of the 42 curriculum by a-khairi, sel-hime, abismail, mlaidi.*
 
# CampusCart
 
A marketplace for students of the 42 Network campuses in Morocco — Khouribga, Benguerir, Tétouan and Rabat. Students list textbooks, electronics, phones, clothes and shoes, browse by campus and category, add friends, and export or delete everything the system holds about them.
 
Built for **ft_transcendence**, subject v21.2.
 
```
https://localhost:8443
```
 
---
 
## Team
 
| Member | Role | Owns |
|---|---|---|
| `a-khairi` | Product Owner · Backend | Express layering, authentication, product and friendship domains |
| `sel-hime` | Tech Lead · Backend | Prisma schema and migrations, validation, GDPR endpoints, uploads |
| `abismail` | Project Manager · DevOps | Compose topology, nginx and TLS, Prometheus + Grafana, ELK, health checks, backups, CI, Makefile |
| `mlaidi` | Frontend | React SPA, design system, i18n (en / fr / ar), marketplace and profile screens |
 
---
 
## Modules
 
15 points claimed across 11 modules.
 
| Module | Type | Pts | State |
|---|---|---|---|
| Framework for frontend and backend | Major | 2 | Implemented |
| Standard user management and authentication | Major | 2 | Implemented |
| Use an ORM | Minor | 1 | Implemented |
| Advanced search | Minor | 1 | Implemented |
| Monitoring — Prometheus + Grafana | Major | 2 | Implemented |
| Log management — ELK | Major | 2 | Implemented |
| Custom design system | Minor | 1 | Implemented |
| Health check, status page, automated backups | Minor | 1 | Implemented |
| GDPR compliance | Minor | 1 | Implemented |
| Support for additional browsers | Minor | 1 | Implemented |
| Multiple language support | Minor | 1 | Implemented |
 
**Multiple language support:** English, French and Arabic, through i18next with browser language detection and an in-app switcher. Arabic sets `dir="rtl"` on the document, and layout spacing uses logical properties (`ps-*`, `pe-*`) so the interface mirrors rather than breaking. The chosen language persists across visits.
 
Two-factor authentication was implemented and then removed (commit `f23f4ab`, migration `20261206175000_remove_two_factor_fields`). It is not claimed.
 
`readme_team.md` and `ROADMAP_16_POINTS.md` contain older module counts and are superseded by this table.
 
---
 
## Quick start
 
**Requirements:** Docker and Docker Compose, `make`, `openssl`, `curl`. No `/etc/hosts` entry and no `vm.max_map_count` change are needed — Elasticsearch runs with `node.store.allow_mmap: false`.
 
**Disk:** Elasticsearch turns RED past 90% host disk use. Keep several GB free.
 
```sh
git clone https://github.com/kirkl9tall/transcendence && cd transcendence
 
cp .env.example .env                    # fill in the secrets
cp backend/.env.example backend/.env    # fill in the secrets
 
make install                            # full stack, including ELK
```
 
For the stack without ELK — lighter, and what CI runs:
 
```sh
make up
```
 
### Where things are
 
| URL | Service | Notes |
|---|---|---|
| `https://localhost:8443` | **CampusCart** | Self-signed certificate; the browser will warn |
| `http://localhost:8080` | redirect | 301 to 8443 |
| `http://127.0.0.1:3001` | Grafana | user `admin`, password from `GRAFANA_ADMIN_PASSWORD` |
| `http://127.0.0.1:9090` | Prometheus | no authentication — localhost-bound only |
| `http://127.0.0.1:9093` | Alertmanager | |
| `http://127.0.0.1:5601` | Kibana | user `elastic` |
| `http://127.0.0.1:8025` | Mailpit | all outgoing mail lands here in the default config |
| `127.0.0.1:5433` | PostgreSQL | |
 
Only nginx is published on all interfaces. Everything else binds `127.0.0.1`, so it is reachable from the host and from nowhere else.
 
---
 
## Architecture
 
```
browser
   │  HTTPS :8443
   ▼
 nginx ───── static file?            → serve the Vite build
   │   ───── /api/*, /uploads/*      → proxy_pass http://backend:3000
   │   ───── anything else           → try_files … /index.html   (SPA fallback)
   │   ───── /api/metrics            → 404   (blocked at the edge)
   ▼
backend  (Express 4 on Node 20)
   │  metricsMiddleware → router → Zod validator → controller → service
   ▼
Prisma 7 ──▶ PostgreSQL 16   (db:5432)
 
out of band
  db, backend, nginx ──GELF/udp:12201──▶ logstash ──▶ elasticsearch ──▶ kibana
  prometheus ──scrape /5s──▶ backend · node-exporter · postgres-exporter · cadvisor
  prometheus ──alert──▶ alertmanager ──SMTP──▶ mailpit
```
 
TLS terminates at nginx. Everything behind it speaks plain HTTP on the private Compose network, which nothing outside the host can reach.
 
Because nginx serves both the SPA and the API on one origin, every request is same-origin: no CORS configuration and no preflights.
 
### Frontend build
 
`nginx/Dockerfile` is multi-stage. Stage one is `node:20-alpine` and runs `npm ci && npm run build` in `frontend/`. Stage two is `nginx:alpine` and copies `/app/dist` into `/usr/share/nginx/html`. **The running container has no Node and no `node_modules`** — only nginx and a folder of static files.
 
### Backend startup
 
`backend/docker-entrypoint.sh` runs on every container start:
 
1. `npx prisma migrate deploy` — 10 migrations
2. `node add_category.js` — seeds the five categories, `skipDuplicates`
3. `exec node src/server.js`
 
### Frontend routes
 
`/` · `/marketplace` · `/profile` · `/profile/:id` · `/friends` · `/signin` · `/signup` · `/privacypolicy` · `/termsofservice` · `/status`
 
Routing is client-side, so deep links and refreshes rely on the nginx `try_files` fallback.
 
---
 
## Services
 
**11 services** in the default profile, **14** with `--profile elk`.
 
| Service | Image / build | Profile | Host port |
|---|---|---|---|
| `nginx` | build `nginx/Dockerfile` | default | `8443:443`, `8080:80` |
| `backend` | build `./backend` | default | internal only (`expose: 3000`) |
| `db` | `postgres:16-alpine` | default | `127.0.0.1:5433` |
| `db-backup` | `postgres:16-alpine` | default | — |
| `prometheus` | `prom/prometheus:v3.5.0` | default | `127.0.0.1:9090` |
| `alertmanager` | `prom/alertmanager:v0.28.1` | default | `127.0.0.1:9093` |
| `grafana` | `grafana/grafana:11.6.0` | default | `127.0.0.1:3001` |
| `node-exporter` | `prom/node-exporter:v1.9.1` | default | `127.0.0.1:9101` |
| `postgres-exporter` | `postgres-exporter:v0.17.1` | default | `127.0.0.1:9187` |
| `cadvisor` | `gcr.io/cadvisor/cadvisor:latest` | default | `127.0.0.1:8085` |
| `mailpit` | `axllent/mailpit:latest` | default | `127.0.0.1:8025` |
| `elasticsearch` | `elasticsearch:8.17.0` | `elk` | `127.0.0.1:9200` |
| `kibana` | `kibana:8.17.0` | `elk` | `127.0.0.1:5601` |
| `logstash` | `logstash:8.17.0` | `elk` | `127.0.0.1:12201/udp` |
 
Named volumes: `db_data`, `prometheus_data`, `grafana_data`, `alertmanager_data`, `es_data`.
 
ELK sits behind a profile because Elasticsearch needs a JVM and several hundred MB of heap, and the application and monitoring stack is useful without it.
 
---
 
## Environment
 
Two files, both gitignored and both excluded from the images by `.dockerignore`.
 
**Root `.env`** — loaded by the Makefile (`include .env` / `export`) and by Compose for `db` and `db-backup`.
 
**`backend/.env`** — loaded by the `backend` service.
 
| Variable | Used by | Required |
|---|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | db, db-backup, postgres-exporter, backup script, Makefile | yes |
| `DATABASE_URL`, `DIRECT_URL` | Prisma | yes |
| `JWT_SECRET` | auth service, auth middleware | yes |
| `JWT_EXPIRES_IN` | auth service | default `1h` |
| `PORT` | `backend/src/server.js` | default `3000` |
| `PUBLIC_BASE_URL` | GDPR controller — builds the deletion link | yes |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | email service | yes |
| `GRAFANA_ADMIN_PASSWORD` | grafana | yes — Compose fails without it |
| `NGINX_HTTPS_PORT`, `NGINX_HTTP_PORT` | compose | defaults 8443 / 8080 |
| `ELASTIC_PASSWORD`, `KIBANA_PASSWORD`, `KIBANA_ENCRYPTION_KEY`, `LOGSTASH_PASSWORD` | ELK, Makefile | with `--profile elk` |
| `BACKUP_FILE` | `make restore` | on the command line |
 
Set `SMTP_HOST=mailpit` and `SMTP_PORT=1025` to keep all mail inside the stack. Any other value sends real email.
 
---
 
## Make targets
 
| Target | Does |
|---|---|
| `make install` | Full first run: certificates → Elasticsearch → ELK users → snapshot repository and SLM → ILM → the rest of the stack → wait for Kibana → import saved objects → restart nginx |
| `make up` | Certificates, then the stack without ELK. What CI runs. |
| `make down` / `make clean` | Stop containers, keep volumes |
| `make fclean` | Stop containers and remove volumes |
| `make re` | `clean` then `up` |
| `make ci` | `certs` then `up` |
| `make backup` | One-off `pg_dump` into `backups/manual-<timestamp>.dump` |
| `make restore BACKUP_FILE=…` | `pg_restore --clean --if-exists` from that file |
| `make certs` | Regenerate the self-signed certificate (RSA 2048, 365 days, CN=localhost) |
| `make logs` / `make ps` / `make build` | Compose wrappers |
| `make elk-users` | Kibana system password, `logstash_writer` role, `logstash_internal` user |
| `make elk-snapshots` | Fix `/snapshots` ownership, register the repository, install the SLM policy |
| `make elk-ilm` | Install the ILM policy and the index template |
| `make kibana-import` | Import `monitoring/kibana/dashboards.ndjson` |
 
`make install` runs `elk-snapshots` **before** `elk-ilm`, because the ILM policy's `wait_for_snapshot` action references the SLM policy by name and fails if it does not yet exist.
 
The Kibana step polls `/api/status` rather than sleeping a fixed time. nginx is restarted at the end because it resolves upstream hostnames once at startup; a name that did not exist then stays unresolved.
 
---
 
## Observability
 
### Metrics
 
Prometheus scrapes every **5s** and evaluates rules every **15s**. Retention is the 15-day default.
 
| Job | Target | Gives |
|---|---|---|
| `backend` | `backend:3000/api/metrics` | application metrics, below |
| `node` | `node-exporter:9100` | host CPU, memory, disk, filesystem |
| `postgres` | `postgres-exporter:9187` | connections, transactions, `pg_up` |
| `cadvisor` | `cadvisor:8080` | per-container CPU and memory |
| `prometheus`, `alertmanager`, `grafana` | self | component health |
 
Instrumentation in `backend/src/config/metrics.js`:
 
| Metric | Type | Labels |
|---|---|---|
| `http_requests_total` | counter | method, route, status |
| `http_request_duration_seconds` | histogram | method, route, status — buckets 0.01 / 0.05 / 0.1 / 0.3 / 0.5 / 1 / 2 s |
| `campuscart_users_total` | gauge | — |
| `campuscart_products_total` | gauge | — |
 
Plus `collectDefaultMetrics()` for heap, GC, event-loop lag and file descriptors.
 
Requests are labelled with the **route pattern** (`/api/products/:id`), never the raw URL, so one series covers every product instead of one per id. Unmatched requests are labelled `unmatched`.
 
`/api/metrics` returns 404 through nginx. Prometheus reaches it directly on the Compose network.
 
### Alerts
 
Rules in `monitoring/prometheus/alerts.yml`, delivered by Alertmanager over SMTP to Mailpit.
 
| Alert | Expression | For |
|---|---|---|
| `BackendDown` | `up{job="backend"} == 0` | 1m |
| `HighHeapUsage` | heap used / heap total > 0.9 | 5m |
 
### Dashboards
 
Grafana's data source and dashboards are provisioned from files, so a clean install comes up configured rather than needing a manual import. `monitoring/grafana/dashboards/backend-overview.json` carries nine panels covering availability, throughput, latency, status codes, resource use and the two business gauges.
 
### Logs
 
`db`, `backend` and `nginx` use the Docker **GELF** log driver and ship stdout to Logstash on UDP 12201. Logstash applies `%{HTTPD_COMBINEDLOG}` to nginx access lines, renames fields to ECS v8 names, and writes to a daily index `logstash-YYYY.MM.dd` in Elasticsearch.
 
Kibana ships with an index pattern over `logstash-*`, two saved searches and a "CampusCart logs" dashboard with panels by container, by status code and by URL.
 
**Retention:** an index is deleted by ILM at **7 days**, but only after `wait_for_snapshot` confirms it is in a successful snapshot. SLM snapshots `logstash-*` daily at 01:30 into the `campuscart-backups` filesystem repository and expires them at **30 days**.
 
So a log line is searchable for about 7 days and restorable for about 30 more.
 
---
 
## Backups and recovery
 
A `db-backup` container runs a shell loop: one `pg_dump -F c` per 24 hours into `./backups/`, deleting dumps older than 7 days.
 
Each dump is written to `<name>.tmp` and renamed only on success. `mv` within one filesystem is atomic, so **a file named `*.dump` is always a dump that finished** — an interrupted backup leaves no file that looks valid.
 
```sh
make backup                                              # on demand
make restore BACKUP_FILE=backups/campuscart-….dump       # restore
```
 
`make restore` checks the file exists and exits 1 if not, then runs `pg_restore --clean --if-exists`.
 
The full procedure is in `Docs/disaster-recovery.md`. It has been executed against live data, including one recovery from restoring the wrong dump.
 
Elasticsearch has its own backups through SLM, described above.
 
---
 
## Health
 
| Layer | Answers |
|---|---|
| Docker `healthcheck` | Is the container's process alive? Gates `depends_on: service_healthy`. |
| `GET /api/health` | Liveness, used by the container healthcheck. |
| `GET /api/status` | Can the backend reach the database? Runs `SELECT 1` through Prisma. Returns **200 `ok`** or **503 `degraded`**. |
| `/status` page | The same answer for a human, polled every 5 seconds. |
 
The degraded case returns 503 rather than 200, because load balancers, monitors and healthchecks read the status code and never the body.
 
---
 
## Known limitations
 
Stated deliberately rather than discovered.
 
**Infrastructure**
 
- One Elasticsearch node, zero replicas. Live log data has no redundancy; snapshots mitigate but do not solve it.
- GELF over UDP is fire-and-forget. Log lines produced while Logstash is unavailable are lost, with no retry and no back-pressure. A disk-backed queue or a broker is the real fix.
- The Logstash grok filter selects nginx events by container name, which Compose derives from the directory name. Cloning into a differently named folder stops nginx access logs being parsed.
- `make fclean` does not pass `--profile elk`, so ELK containers and `es_data` survive it.
- `make certs` regenerates the certificate on every run.
- The Kibana readiness poll has no timeout; a Kibana that never starts hangs `make install`.
- `cadvisor`, `mailpit` and `nginx` images are not pinned to a version.
 
**Monitoring**
 
- No `DatabaseDown` alert, although `pg_up` is exported and the status page already detects the condition.
- `HighHeapUsage` compares V8 heap used to heap total, a ratio that sits near 0.9 under normal garbage collection, so it is noisy. An absolute threshold on `process_resident_memory_bytes` is the correct form.
- No per-container alerting, and no alerting on log content.
 
**Data and privacy**
 
- Database dumps are unencrypted and stored on the same host. There is no off-site copy.
- `backend/uploads` is not backed up.
- Files under `/uploads/` are served without access control: anyone holding the URL can fetch them.
- The account-deletion token is passed as a URL query parameter, so it appears in nginx access logs and therefore in Elasticsearch.
- `GET /api/gdpr/export` omits friendships, `lastSeenAt` and past GDPR requests.
- Elasticsearch snapshots are taken with the default `include_global_state`, so they also contain the `.security-7` index.
 
**Other**
 
- `backend/prisma/seed.js` is empty, so `make seed` loads nothing.
- Expired `DeleteToken` rows are never purged by any job.
- Arabic layout mirroring is handled with logical properties and is correct on the main screens; a few dense components have not been reviewed glyph by glyph in RTL.
 
---
 
## Repository layout
 
```
backend/            Express API, Prisma schema and migrations, Dockerfile
frontend/           React SPA — Vite, Tailwind, i18next
nginx/              nginx.conf, multi-stage Dockerfile, certificate generation
monitoring/
  prometheus/       prometheus.yml, alerts.yml
  alertmanager/     alertmanager.yml
  grafana/          provisioning and dashboards
  logstash/         logstash.conf
  elasticsearch/    ilm-policy.json, slm-policy.json, index-template.json
  kibana/           dashboards.ndjson
backups/            database dumps (gitignored)
snapshots/          Elasticsearch snapshot repository (gitignored)
Docs/               disaster recovery and project notes
makefile            the documented interface to the stack
```
 
---
 
## Conventions
 
- Never commit to `main` directly — branch and merge.
- Never `git push --force` over shared work; `--force-with-lease` if a force is unavoidable.
- Secrets live in `.env` files, never in Compose, provisioning files or the repository.
- Anything configured by hand belongs in the Makefile, or it breaks on the next clean clone.
 
# CampusCart — Verified Team README

This file records the actual repository responsibilities and the module score verified against the subject and the current codebase.

## Team

| Member | 42 login | Role | Responsibilities |
|---|---|---|---|
| Abdelali Khairi | `a-khairi` | Product Owner / Backend | Express structure, authentication, JWT, 2FA, profile API, friends API, validation and API documentation |
| Salah-Eddine El Himeur | `sel-hime` | Technical Lead / Backend | Prisma/PostgreSQL, products/categories, search/filter/pagination, GDPR, upload backend |
| Abdelilah Ismaili Alaoui | `abismail` | Project Manager / DevOps | Docker Compose, nginx HTTPS, health/status APIs and status page, ELK, Prometheus, Grafana, alerting and Make targets |
| Mohammed Laidi | `mlaidi` | Developer / Frontend | React/Vite UI, Tailwind components, marketplace pages, i18n, RTL and upload UI |

## Project Management

- Feature work is divided by backend, frontend and DevOps responsibility.
- GitHub branches, pull requests and merge commits track changes.
- Each team member must be able to explain their own code and perform the evaluation modification live.
- The subject minimum is 14 points. The verified implementation score below is 13 until one additional module is validated.

## Verified module score

| Member | Module | Subject type | Points | Verified status |
|---|---|---|---:|---|
| Abdelali | Framework for frontend and backend | Major | 2 | Express and React/Vite are implemented |
| Abdelali | Standard user management and authentication | Major | 2 | profile/avatar/friends plus login/logout presence and last-seen |
| Abdelali | Complete 2FA | Minor | 1 | TOTP setup, QR, enable, login and disable are implemented |
| Salah | ORM | Minor | 1 | Prisma schema and migrations are implemented |
| Salah + Mohammed | Advanced search | Minor | 1 | text search, category/campus filters, sort and pagination |
| Salah | GDPR compliance | Minor | 1 | export, confirmation email and confirmed deletion |
| Abdelilah | Health/status and backups | Minor | 1 | `/api/health`, `/api/status`, frontend `/status`, database ping, daily backup, restore target |
| Abdelilah | Prometheus and Grafana | Major | 2 | metrics, exporters, dashboards and alert rules |
| Abdelilah | ELK log management | Major | 2 | Elasticsearch, Logstash, Kibana, security and ILM |
| **Total** | | | **13** | **Minimum not reached yet; 1 more validated point is needed** |

## Individual contributions

### Abdelali Khairi

- Implemented Express routing/controller/service structure for authentication.
- Implemented registration, login, JWT cookies, password hashing and logout.
- Implemented TOTP setup, QR code, login verification and 2FA disable.
- Implemented public profile, profile update and friends add/accept/decline/remove/list APIs.
- Marked users online on registration, normal login and successful 2FA login; marked offline and last-seen on logout.
- Added Zod validation and JWT middleware coverage.

Evidence:

- [auth routes](/goinfre/a-khairi/transcendence/backend/src/routes/auth.routes.js)
- [auth controller](/goinfre/a-khairi/transcendence/backend/src/controllers/auth.controller.js)
- [auth service](/goinfre/a-khairi/transcendence/backend/src/services/auth.service.js)
- [friends routes](/goinfre/a-khairi/transcendence/backend/src/routes/friends.routes.js)

### Salah-Eddine El Himeur

- Maintained the Prisma/PostgreSQL schema and migrations.
- Implemented categories, products, listing validation, image association and deletion.
- Implemented text search, category/campus filtering, sort and pagination.
- Implemented Multer upload validation and avatar/product file cleanup.
- Implemented GDPR export/delete confirmation, confirmation emails and request records.
Evidence:

- [Prisma schema](/goinfre/a-khairi/transcendence/backend/prisma/schema.prisma)
- [product routes](/goinfre/a-khairi/transcendence/backend/src/routes/products.routes.js)
- [product service](/goinfre/a-khairi/transcendence/backend/src/services/product.service.js)
- [GDPR routes](/goinfre/a-khairi/transcendence/backend/src/routes/gdpr.routes.js)
- [Makefile](/goinfre/a-khairi/transcendence/makefile)

### Abdelilah Ismaili Alaoui

- Configured Docker Compose for PostgreSQL, backend, nginx, monitoring and optional ELK.
- Configured nginx HTTPS and HTTP-to-HTTPS redirect.
- Implemented `GET /api/health` and `GET /api/status`, including PostgreSQL health checks.
- Implemented the frontend `/status` page and 5-second status polling.
- Implemented Docker healthchecks for backend and nginx.
- Configured daily database backup plus manual backup and restore Make targets.
- Implemented `GET /api/metrics` with Prometheus counters, histogram and business gauges.
- Configured Prometheus jobs, Grafana dashboards/datasource provisioning and alert rules.
- Configured Logstash, Elasticsearch security, ILM retention and Kibana dashboard import.
- Configured status, health and backup-related Make targets.

Evidence:

- [Docker Compose](/goinfre/a-khairi/transcendence/docker-compose.yaml)
- [nginx configuration](/goinfre/a-khairi/transcendence/nginx/nginx.conf)
- [Prometheus configuration](/goinfre/a-khairi/transcendence/monitoring/prometheus/prometheus.yml)
- [Grafana dashboard](/goinfre/a-khairi/transcendence/monitoring/grafana/dashboards/backend-overview.json)
- [Logstash pipeline](/goinfre/a-khairi/transcendence/monitoring/logstash/pipeline/logstash.conf)
- [Makefile](/goinfre/a-khairi/transcendence/makefile)

### Mohammed Laidi

- Built the React/Vite frontend and Tailwind component system.
- Implemented marketplace search/filter/sort/pagination UI.
- Implemented English, French and Arabic i18n resources.
- Implemented RTL document direction and RTL layout adjustments.
- Implemented upload preview and client-side type/size validation.

Evidence:

- [frontend package](/goinfre/a-khairi/transcendence/frontend/package.json)
- [i18n setup](/goinfre/a-khairi/transcendence/frontend/src/i18n.js)
- [translations](/goinfre/a-khairi/transcendence/frontend/src/translate)
- [marketplace page](/goinfre/a-khairi/transcendence/frontend/src/pages/Marketplace/index.jsx)

## Modules not claimed

The following items must not be counted until they are demonstrably complete:

- File upload and management: previews, size/MIME checks and deletion exist, but progress, server-side magic-byte validation and dedicated complete upload/delete endpoints are missing.
- Multiple languages: translation resources exist, but hardcoded user-facing text remains.
- RTL support: Arabic direction and partial RTL classes exist, but complete layout mirroring is not demonstrated across every page.
- Real-time WebSockets and chat: no Socket.IO or chat implementation.
- Notification system: no notification model or REST API.
- OAuth 2.0: removed.
- PWA, SSR, public API, microservices and advanced gaming modules: not implemented.

## Privacy and terms

[Privacy Policy](/goinfre/a-khairi/transcendence/frontend/src/pages/PrivacyPolicy/index.jsx) and [Terms of Service](/goinfre/a-khairi/transcendence/frontend/src/pages/TermsOfService/index.jsx) are accessible in the application footer.

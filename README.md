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
- Ports `8443`, `8080`, `5433`, `9090`, `9093`, `3001`, `9101`, and `9187` available

### Configuration

Copy the example environment files and replace the placeholders:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

At minimum, set PostgreSQL credentials, `JWT_SECRET`, `JWT_EXPIRES_IN`, Grafana credentials, SMTP settings (for GDPR confirmation emails), and ELK passwords.

### Start

```bash
make up
```

Open `https://localhost:8443`.

The HTTP endpoint is redirected to HTTPS. The project starts with:

```bash
docker compose up --build -d --wait
```

### ELK setup

ELK services use the `elk` Compose profile:

```bash
make install
```

This starts Elasticsearch, Kibana and Logstash, configures secured users, imports the ILM policy and loads the Kibana dashboard.

### Database backup and restore

```bash
make backup
make restore BACKUP_FILE=backups/manual-YYYYMMDD-HHMMSS.dump
```

The `db-backup` service creates daily PostgreSQL dumps and removes dumps older than seven days. See [Docs/disaster-recovery.md](Docs/disaster-recovery.md) for restore verification notes.

### Useful commands

```bash
make ps
make logs
make down
make re
make clean
make fclean
```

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
- `/api/metrics`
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

- `apideleteGdprAccount` in `frontend/src/api/client.js` sends `DELETE /api/gdpr`, while `backend/src/routes/gdpr.routes.js` listens on `DELETE /api/gdpr/delete`, causing a 404 on account deletion requests.
- `monitoring/alertmanager/alertmanager.yml` has a placeholder `default` receiver without an email or webhook target configured.
- `backend/prisma/seed.js` is empty, so `make seed` does not create repeatable demo listings. Demo data added manually to the database is not available after a fresh setup.
- The ELK profile must be started with `make install`; it is not part of `make up`.
- Automated frontend tests do not exist yet (`npm test` runs Vitest with `--passWithNoTests`), and backend unit/integration tests should be re-run inside Docker after aligning `gdpr.routes.js` / `gdpr.controller.js` with `gdpr.test.js`.

## Privacy and Terms

The application includes real [Privacy Policy](frontend/src/pages/PrivacyPolicy/index.jsx) and [Terms of Service](frontend/src/pages/TermsOfService/index.jsx) pages, linked from the frontend footer and updated to reflect the actual features of CampusCart.

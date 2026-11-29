*This project has been created as part of the 42 curriculum by a-khairi, sel-hime, abismail, mlaidi.*

# CampusCart

## Description

CampusCart is a student marketplace for discovering, publishing and managing local listings. Users can create accounts, manage profiles and avatars, browse listings by category/campus/search/sort, add listings with images, and manage friends. Backend TOTP/2FA routes exist, but the frontend setup and login-challenge flow is not integrated yet.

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

At minimum, set PostgreSQL credentials, `JWT_SECRET`, `JWT_EXPIRES_IN`, Grafana credentials, and ELK passwords.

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

The `db-backup` service creates daily PostgreSQL dumps and removes dumps older than seven days.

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
| Abdelali Khairi | `a-khairi` | Product Owner / Backend | Express architecture, authentication, 2FA, users, friends, API validation |
| Salah-Eddine El Himeur | `sel-hime` | Technical Lead / Backend | Prisma/PostgreSQL, products, upload backend, GDPR, search/filter/pagination |
| Abdelilah Ismaili Alaoui | `abismail` | Project Manager / DevOps | Docker Compose, nginx HTTPS, `/api/health`, `/api/status`, status page, Prometheus, Grafana, ELK, CI-oriented Make targets |
| Mohammed Laidi | `mlaidi` | Developer / Frontend | React/Vite frontend, Tailwind UI, marketplace pages, i18n, RTL and upload UI |

### Project Management

- Work is divided by feature area and integrated through pull requests and merge commits.
- Contributions are tracked through GitHub branches and commit history.
- Backend and frontend changes are organized by route, controller, service, Prisma model and page/component ownership.
- No chat, Socket.IO or notification module was implemented.

## Technical Stack

- **Frontend:** React 18, Vite 5, React Router, Tailwind CSS 4, i18next
- **Backend:** Node.js, Express 4
- **Database:** PostgreSQL 16 with Prisma 7 ORM
- **Security:** bcrypt, JWT cookies, TOTP/otplib, Zod validation
- **Uploads:** Multer, server-side MIME/size validation
- **Proxy:** nginx with HTTP-to-HTTPS redirect
- **Containers:** Docker and Docker Compose
- **Monitoring:** Prometheus, Grafana, Alertmanager, Node Exporter and PostgreSQL Exporter
- **Log management:** Elasticsearch, Logstash and Kibana

Express was chosen for its routing/controller ecosystem, while Prisma provides typed database access and migrations. PostgreSQL was chosen for relational data, constraints and reliable transactions.

## Database Schema

The Prisma schema is at [backend/prisma/schema.prisma](/goinfre/a-khairi/transcendence/backend/prisma/schema.prisma). It defines:

- `User`: account credentials, profile fields, avatar, 2FA secret, GDPR consent and online fields
- `Category`: category names and icons
- `Product`: seller, category, title, description, price and campus location
- `ProductImage`: image URL linked to a product
- `Friendship`: requester, addressee and PENDING/ACCEPTED/BLOCKED status
- `GdprRequest`: export/delete request type and status
- `DeleteToken`: temporary token used for confirmed account deletion

Main relations: a user creates products, a product belongs to a category, a product has multiple images, users send friendships, and GDPR requests belong to users.

## Implemented Features

| Feature | Owner | Implementation |
|---|---|---|
| Registration and login | Abdelali | bcrypt password hashing, JWT cookies, Zod validation |
| 2FA | Abdelali | Backend TOTP setup, login-verification and disable routes; frontend setup and login-challenge flow is incomplete |
| Profile and public profile | Abdelali | profile update, public profile, bio/phone/campus fields |
| Online presence | Abdelali | login/register/2FA login mark online; logout marks offline and updates lastSeen |
| Avatar management | Abdelali and Salah | multipart upload, default avatar, replace/remove and file cleanup |
| Friends | Abdelali | API supports send/accept/decline/remove/list; public-profile friendship state and frontend error handling need completion |
| Products and categories | Salah | create/list/detail/delete listings and category API |
| Advanced search | Salah and Mohammed | search, category/campus filtering, sorting and pagination |
| Upload UI and backend | Salah and Mohammed | type/size validation, preview, image listing and delete behavior |
| GDPR export/delete | Salah | export and confirmation-based delete APIs; complete browser flow has not been validated |
| Health and status | Abdelilah | `/api/health`, `/api/status`, database ping, frontend `/status` page; daily backup and restore tooling |
| HTTPS deployment | Abdelilah | nginx TLS, HTTP redirect and Docker Compose |
| Prometheus/Grafana | Abdelilah | `/api/metrics`, exporters, dashboards and alert rules |
| ELK | Abdelilah | Elasticsearch, Logstash, Kibana, secured users and ILM policy |
| i18n | Mohammed | English, French and Arabic resources with language switching; some pages remain hardcoded |
| RTL | Mohammed | Arabic document direction and partial RTL styling; full application mirroring is incomplete |

## Modules

The points below are potential points; count a module only after its full user-facing flow has been tested. The latest integration check validated 12 points, not all potential points below.

| Module | Type | Points | Owner | Evidence |
|---|---|---:|---|---|
| Framework for frontend and backend | Major | 2 | Abdelali, Salah, Mohammed | React/Vite frontend and Express backend |
| Standard user management and authentication | Major | 2 | Abdelali | profile, avatar, friends, online/last-seen presence, secure login |
| 2FA (frontend incomplete) | Minor | 1 potential (not validated) | Abdelali | Backend TOTP routes exist; frontend setup and login challenge are missing |
| ORM | Minor | 1 | Salah | Prisma schema, migrations and Prisma models |
| Advanced search | Minor | 1 | Salah and Mohammed | search text, category/campus filters, sort and pagination |
| GDPR compliance | Minor | 1 potential (not validated) | Salah | Export and confirmation-based deletion APIs exist; complete browser flow is not verified |
| Health check/status with backups | Minor | 1 | Abdelilah | `/api/health`, `/api/status`, frontend `/status`, database health, daily backup and `make restore` |
| Monitoring with Prometheus and Grafana | Major | 2 | Abdelilah | custom metrics, exporters, Grafana provisioning and alerts |
| ELK log management | Major | 2 | Abdelilah | Elasticsearch, Logstash, Kibana, security and 7-day ILM |
| Additional browser support | Minor | 1 validated | Team | Firefox and Brave compatibility matrix below; Chrome is the reference browser |
| **Total** | | **14 potential / 12 validated** | | The evaluation requires 14 validated points; at least 2 more points must be validated or added |

### Browser compatibility

Manual checks were run on 2026-11-29 with Chrome 157.0.8103.50, Firefox 160.0, and Brave 157.1.99.56. Firefox and Brave passed checks for marketplace rendering, category filtering, search, price sorting, pagination, product details, login/profile navigation, edit-profile/new-listing/account-settings modals, status and legal pages, French and Arabic language switching, and a 390px mobile-sized viewport with no horizontal overflow. The Chrome reference check also covered marketplace filtering/search/sort/pagination, language switching, responsive layout, and signup.

No browser-specific rendering or interaction defects were found in these flows, so no browser-specific source changes were needed. Safari, Edge, and physical mobile devices were not tested. Brave shares Chromium's browser engine with Chrome; Firefox provides the additional Gecko-engine check. The browser sessions used a temporary local HTTP bridge because the local nginx certificate is self-signed, so these checks do not validate browser TLS trust. This matrix does not cover image-upload submission, friend-request state changes, the incomplete 2FA UI, or the full GDPR export/deletion flow; see the limitations below.

### Modules not claimed

- **File upload and management:** previews, size/MIME checks and deletion exist, but server-side magic-byte validation, upload progress, and a complete dedicated upload/delete API are missing.
- **Multiple languages:** complete translation resources exist for EN/FR/AR, but several user-facing pages remain hardcoded and are not fully translatable.
- **RTL support:** Arabic direction and some RTL classes exist, but complete layout mirroring is not demonstrated across the full application.
- **Real-time WebSockets and chat:** Socket.IO and chat APIs are not present.
- **Notifications:** no notification model or notification API is present.
- OAuth 2.0, PWA, SSR, public API, microservices and other modules are not implemented.

## API Documentation

Detailed API documentation is stored in [Documentation_API/](/goinfre/a-khairi/transcendence/Documentation_API).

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

- Chat and real-time notifications are not implemented.
- The ELK profile must be started with `make install`; it is not part of the default Compose startup.
- `backend/prisma/seed.js` is empty, so `make seed` does not create repeatable demo listings. Demo data added manually to the current database is not available after a fresh database setup.
- The Privacy Policy and Terms pages describe features that are not implemented, including Google sign-in, messaging, checkout, reviews and recommendations; their content needs to match the actual application.
- Automated test suites should still be run after dependency installation; the browser compatibility checks above are manual and do not replace them.

## Privacy and Terms

The application includes real [Privacy Policy](/goinfre/a-khairi/transcendence/frontend/src/pages/PrivacyPolicy/index.jsx) and [Terms of Service](/goinfre/a-khairi/transcendence/frontend/src/pages/TermsOfService/index.jsx) pages, linked from the frontend footer.

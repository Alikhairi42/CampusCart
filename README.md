*This project has been created as part of the 42 curriculum by a-khairi, sel-hime, abismail, mlaidi.*

# CampusCart

A peer-to-peer student marketplace for the **1337 Network campuses in Morocco** (Rabat, Khouribga, Benguerir and Tétouan). Students publish and browse listings, filter and sort them by campus and category, add friends and see who is online, and use the app in English, French or Arabic (right-to-left). Users can export their data or delete their account (GDPR). The whole stack runs in Docker behind an HTTPS Nginx gateway, with Prometheus/Grafana monitoring, ELK log management and automated PostgreSQL backups.

---

## Table of Contents

- [Description](#description)
- [Team Information](#team-information)
- [Project Management](#project-management)
- [Technical Stack](#technical-stack)
- [Database Schema](#database-schema)
- [Features List](#features-list)
- [Modules](#modules)
- [Individual Contributions](#individual-contributions)
- [Instructions](#instructions)
- [Resources](#resources)

---

## Description

CampusCart helps 1337 students buy, sell and find textbooks, electronics, phones, clothes and shoes inside their own campus community, without ads or third-party platforms.

**Key features:** listings with images, advanced search (filters, sorting, pagination), user profiles with avatars, friends with online status, English/French/Arabic with full RTL, GDPR data export and account deletion, a health/status page with automated backups, and monitoring and log management.

### Architecture Overview

```text
Browser (HTTPS :8443, HTTP :8080 -> 301 redirect)
   │
   ▼
Nginx (TLS termination, reverse proxy, static React build)
   ├── /                        ──▶ React SPA (try_files fallback)
   ├── /api/*  and /uploads/*   ──▶ Express backend (backend:3000)
   └── /api/metrics             ──▶ 404 from outside (scraped internally by Prometheus)
         │
         ▼
Express 4 API (Node 20): router -> Zod validation -> controller -> service -> Prisma
         │
         ▼
Prisma 7 ──▶ PostgreSQL 16 (internal Docker network)

Observability & backups (internal Docker network)
   ├── db, backend, nginx ──(GELF UDP)──▶ Logstash ──▶ Elasticsearch ──▶ Kibana
   ├── Prometheus ──▶ backend, node-exporter, postgres-exporter, cAdvisor
   ├── Prometheus ──(alerts)──▶ Alertmanager ──(SMTP)──▶ Mailpit
   ├── Grafana ──▶ provisioned Prometheus datasource and dashboard
   └── db-backup ──(hourly pg_dump)──▶ ./backups/*.dump
```

---

## Team Information

| Name | Login | Role(s) | Responsibilities |
|---|---|---|---|
| Abdelali Khairi | `a-khairi` | **Product Owner** & Developer (backend) | Product backlog and priorities; Express architecture; authentication and JWT cookies; user profiles; friends; online presence. |
| Salah-Eddine El Himeur | `sel-hime` | **Technical Lead** & Developer (backend) | PostgreSQL schema, Prisma models and migrations; listings; search, filters, sorting and pagination; image uploads; GDPR backend. |
| Abdelilah Ismaili Alaoui | `abismail` | **Project Manager** & Developer (DevOps) | Planning and integration; Docker Compose; Nginx HTTPS; health and status endpoints; Prometheus, Grafana, Alertmanager; ELK; backups and disaster recovery; CI; Makefile. |
| Mohammed Laidi | `mlaidi` | Developer (frontend) | React SPA; Tailwind design system and UI components; marketplace, profile, friends and `/status` pages; client-side validation; EN/FR/AR translations and RTL. |

---

## Project Management

- **Organisation:** work was split by domain (auth/users/friends backend, products/uploads/GDPR backend, frontend, DevOps), with regular team syncs to agree on API contracts and integrate features.
- **Git workflow:** each feature was developed on its own branch and merged into `main` through a reviewed Pull Request (200 merged PRs).
- **CI:** GitHub Actions ([`.github/workflows/ci.yaml`](.github/workflows/ci.yaml)) runs ESLint on `backend/` and `frontend/`, builds the full Docker stack and runs an HTTPS smoke test on every PR to `main` and every push to `main` or `feat/**` branches.
- **Tools:** GitHub (repository, branches, Pull Requests) for code and task tracking.
- **Communication:** Discord for daily communication, plus in-person syncs on campus.

---

## Technical Stack

| Layer | Technologies | Why |
|---|---|---|
| Frontend | React 18.3, Vite 7.3, React Router 7, Axios, Lucide icons | Component-based UI with simple state (`AuthContext` + hooks); Vite produces a static build served directly by Nginx. |
| Styling | Tailwind CSS 4.3 with `@theme` design tokens | Consistent colours and typography from one set of tokens, and built-in `rtl:` variants for Arabic. |
| i18n | i18next 26, react-i18next 17, i18next-browser-languagedetector 8 | Instant language switching, saved preference, and automatic `dir="rtl"` for Arabic. |
| Backend | Node.js 20, Express 4.22, Zod 4, bcrypt 6, jsonwebtoken 9, Multer 2, file-type 16, Nodemailer, express-rate-limit 8 | Clear middleware chain (auth → upload → validation → controller → service); Zod schemas validate request data; bcrypt hashes passwords with a per-password salt; login is rate-limited. A 30-second HTTP heartbeat gives online presence without WebSockets. |
| Database & ORM | PostgreSQL 16 + Prisma 7.10 (`@prisma/adapter-pg`) | PostgreSQL gives relational data with foreign keys, unique constraints and transactions, which fit users, listings and friendships. Prisma gives versioned migrations and parameterised queries. |
| Infrastructure | Docker Compose, Nginx | One command starts every service; Nginx handles TLS, the HTTP → HTTPS redirect and same-origin routing (no CORS needed). |
| Monitoring & logs | Prometheus 3.5, Alertmanager 0.28, Grafana 11.6, node-exporter, postgres-exporter, cAdvisor, Elasticsearch/Logstash/Kibana 8.17, Mailpit | Metrics, dashboards and email alerts; centralised logs with retention and snapshot policies; Mailpit captures all emails locally. |

---

## Database Schema

PostgreSQL 16, defined in [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma) with 12 Prisma migrations.

```text
+-----------------------+       1:N       +-----------------------+       N:1       +-------------------+
|         users         |◄────────────────|       products        |────────────────►|    categories     |
+-----------------------+                 +-----------------------+                 +-------------------+
| id (UUID, PK)         |                 | id (UUID, PK)         |                 | id (SERIAL, PK)   |
| email (UQ)            |                 | seller_id (FK)        |                 | name (UQ)         |
| password_hash         |                 | category_id (FK)      |                 +-------------------+
| username (UQ)         |                 | title                 |
| first_name, last_name |                 | description           |       1:N       +-------------------+
| avatar_url, bio       |                 | price (DECIMAL 10,2)  |────────────────►|  product_images   |
| phone, campus (ENUM)  |                 | location (Campus)     |                 +-------------------+
| last_seen_at          |                 | created_at/updated_at |                 | id (SERIAL, PK)   |
| gdpr_consent_at       |                 +-----------------------+                 | product_id (FK)   |
| created_at/updated_at |                                                           | url, created_at   |
+-----------------------+                                                           +-------------------+
     │           │
     │           │ 1:N (ON DELETE SET NULL)
     │           ▼
     │     +-----------------------+          +---------------------------+
     │     |     gdpr_requests     |          |        DeleteToken        |
     │     +-----------------------+          +---------------------------+
     │     | id (UUID, PK)         |          | id (SERIAL, PK)           |
     │     | user_id (FK, nullable)|          | userId (UUID, UQ)         |
     │     | request_type, status  |          | token (SHA-256, UQ)       |
     │     | created_at            |          | expiresAt, createdAt      |
     │     | completed_at          |          +---------------------------+
     │     +-----------------------+
     │
     │ requester_id / addressee_id -> users.id (ON DELETE CASCADE)
     ▼
+-------------------------------------------------------------------------+
|                               friendships                               |
+-------------------------------------------------------------------------+
| id (UUID, PK), requester_id (FK), addressee_id (FK)                     |
| status (PENDING | ACCEPTED), created_at, updated_at                     |
| UNIQUE (requester_id, addressee_id)                                     |
| UNIQUE (LEAST(requester_id, addressee_id), GREATEST(...))               |
+-------------------------------------------------------------------------+
```

| Table | Key fields (type) | Relations & rules |
|---|---|---|
| `users` | `id` UUID, `email` VARCHAR(255), `password_hash` VARCHAR(255), `username` VARCHAR(30), `first_name` / `last_name` VARCHAR(50), `avatar_url` VARCHAR(500), `bio` TEXT, `phone` VARCHAR(20), `campus` Campus, `last_seen_at` / `gdpr_consent_at` / `created_at` / `updated_at` TIMESTAMP | Unique email and username. Deleting a user cascades to their products and friendships. |
| `categories` | `id` SERIAL, `name` VARCHAR(50) | Unique name. Seeded at startup: `books`, `electronics`, `phones`, `clothes`, `shoes`. |
| `products` | `id` UUID, `seller_id` UUID, `category_id` INT, `title` VARCHAR(120), `description` TEXT, `price` DECIMAL(10,2), `location` Campus, `created_at` / `updated_at` TIMESTAMP | FK to `users` (cascade) and `categories` (restrict); indexed by seller and category. |
| `product_images` | `id` SERIAL, `product_id` UUID, `url` VARCHAR(500), `created_at` TIMESTAMP | FK to `products`, cascade-deleted with the listing; up to 6 per listing. |
| `friendships` | `id` UUID, `requester_id` UUID, `addressee_id` UUID, `status` FriendshipStatus, `created_at` / `updated_at` TIMESTAMP | Both FKs to `users` (cascade). The `LEAST`/`GREATEST` unique index allows only one row per pair of users, in either direction. |
| `gdpr_requests` | `id` UUID, `user_id` UUID (nullable), `request_type` GdprRequestType, `status` GdprRequestStatus, `created_at` / `completed_at` TIMESTAMP | FK to `users`, set to `NULL` when the account is deleted. |
| `DeleteToken` | `id` SERIAL, `userId` UUID, `token` VARCHAR(64), `expiresAt` / `createdAt` TIMESTAMP | One pending token per user; stores only the SHA-256 hash of the emailed token, valid 15 minutes. |

Enums: `Campus` (RABAT, KHOURIBGA, BENGUERIR, TETOUAN), `FriendshipStatus` (PENDING, ACCEPTED), `GdprRequestType` (EXPORT, DELETE), `GdprRequestStatus` (PENDING, COMPLETED, FAILED).

---

## Features List

| Feature | Owner(s) | Description |
|---|---|---|
| Sign up, sign in, sign out | `a-khairi`, `mlaidi` | Registration with GDPR consent and strong-password rules; bcrypt hashing; 1-hour JWT in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie. |
| Profiles & avatars | `a-khairi`, `sel-hime`, `mlaidi` | Public profile (name, avatar, phone, online status and listings; email is never shown). Edit your own profile; upload, replace or remove your avatar, with a default avatar. |
| Friends & online status | `a-khairi`, `mlaidi` | Send, accept, decline and cancel requests; remove friends; friends list with online status (30-second heartbeat). |
| Listings & images | `sel-hime`, `mlaidi` | Create and delete listings with up to 6 JPEG/PNG/WebP images (5 MB each), checked by MIME type and file signature. |
| Search, filters, sorting, pagination | `sel-hime`, `mlaidi` | Case-insensitive search on title and description, campus and category filters, sort by newest or price, 12 items per page, all kept in the URL. |
| Design system | `mlaidi` | Tailwind `@theme` tokens, icon helper, and 14 reusable components (`Button`, `Card`, `Modal`, `FormField`, `Select`, `Textarea`, `Checkbox`, `Badge`, `Avatar`, `FilterPill`, `FormError`, `EmptyState`, `AuthCardLayout`, `Pagination`). |
| Languages & RTL | `mlaidi` | English, French and Arabic (319 keys per language), switcher in the header, saved preference, full right-to-left layout in Arabic. |
| GDPR & legal pages | `sel-hime`, `mlaidi` | JSON data export with email notification; password-protected account deletion confirmed through a 15-minute email link, which removes the account, listings, friendships and uploaded files. Privacy Policy and Terms of Service linked in the footer and on sign-up. |
| Health, backups & recovery | `abismail`, `mlaidi` | Container healthchecks, `/api/health` and `/api/status` (checks the database) by `abismail`; live `/status` page by `mlaidi`; hourly automated `pg_dump`, `make backup` / `make restore`, and a [disaster-recovery guide](Docs/disaster-recovery.md). |
| Monitoring & logs | `abismail` | Prometheus metrics and exporters, alert rules sent by email through Alertmanager, a provisioned Grafana dashboard, and the ELK stack with log parsing, retention and snapshots. |

---

## Modules

**Total: 16 points** = 4 Major × 2 pts (8) + 8 Minor × 1 pt (8), above the 14-point minimum.

| # | Module (Subject v21.2) | Type | Pts | Owner(s) | Justification & implementation |
|---:|---|---|---:|---|---|
| 1 | Web — Use a framework for both frontend and backend | Major | 2 | `a-khairi`, `sel-hime`, `mlaidi` | React 18 SPA (Vite, React Router) and Express 4 REST API with layered routes, validators, controllers and services. |
| 2 | Web — Use an ORM for the database | Minor | 1 | `sel-hime` | Prisma 7 for the schema, queries, transactions and 12 migrations. |
| 3 | Web — Custom-made design system | Minor | 1 | `mlaidi` | `@theme` colour and typography tokens, icon system and 14 reusable components. |
| 4 | Web — Advanced search | Minor | 1 | `sel-hime`, `mlaidi` | Keyword search, campus and category filters, three sort orders and pagination. |
| 5 | User Management — Standard user management and authentication | Major | 2 | `a-khairi`, `sel-hime`, `mlaidi` | Profile editing, avatar upload with default, friends with online status, and profile pages. |
| 6 | Accessibility & i18n — Multiple languages | Minor | 1 | `mlaidi` | i18next with English, French and Arabic, and a language switcher in the header. |
| 7 | Accessibility & i18n — Right-to-left languages | Minor | 1 | `mlaidi` | Arabic switches the page to `dir="rtl"` and mirrors layout and icons, without reloading. |
| 8 | Accessibility & i18n — Additional browsers | Minor | 1 | Team | Chrome, Firefox and Edge supported and tested (see [Browser Support](#browser-support)). |
| 9 | DevOps — Log management with ELK | Major | 2 | `abismail` | Elasticsearch, Logstash and Kibana 8.17 with authentication, 7-day retention (ILM), daily snapshots kept 30 days (SLM) and a Kibana dashboard. |
| 10 | DevOps — Monitoring with Prometheus and Grafana | Major | 2 | `abismail` | Prometheus with exporters, alert rules sent by email, and password-protected Grafana dashboards. |
| 11 | DevOps — Health checks, backups and disaster recovery | Minor | 1 | `abismail`, `mlaidi` | Healthchecks, `/api/health` and `/api/status` endpoints (`abismail`), `/status` page (`mlaidi`), hourly backups and a documented restore procedure. |
| 12 | Data — GDPR compliance | Minor | 1 | `sel-hime`, `mlaidi` | Data export, account deletion with email confirmation, and confirmation emails. |
| | **Total** | **4 Major + 8 Minor** | **16** | | |

---

## Individual Contributions

### Abdelali Khairi (`a-khairi`) — Product Owner & Backend
- **Built:** the Express route/validator/controller/service structure; registration, login, logout and the `verifyToken` middleware; public and private profile APIs; presence heartbeat; the whole friends feature.
- **Challenge:** two users sending each other a friend request at the same moment could create two opposite rows. Solved with a PostgreSQL unique index on `(LEAST(requester_id, addressee_id), GREATEST(requester_id, addressee_id))` and a `409 Conflict` response.

### Salah-Eddine El Himeur (`sel-hime`) — Technical Lead & Backend
- **Built:** the Prisma schema, migrations and category seed; listings with search, filters, sorting and pagination; the upload pipeline with file-signature checks; the central error handler; GDPR export, deletion tokens, confirmation pages and emails.
- **Challenge:** failed uploads or deletions could leave orphan image files on disk. Solved by checking each file's signature right after upload and deleting the stored files on any validation or database error, and by deleting account data inside a Prisma transaction before removing the files.

### Abdelilah Ismaili Alaoui (`abismail`) — Project Manager & DevOps
- **Built:** the Docker Compose setup, Nginx TLS proxy and certificate script, health and status endpoints (`/api/health`, `/api/status`), Prometheus/Alertmanager/Grafana, the ELK pipeline with ILM/SLM and Kibana dashboards, the backup container, the disaster-recovery guide, the Makefile and CI.
- **Challenge:** a failed `pg_dump` could leave an empty dump that would wipe data on restore. Solved by writing to a temporary file and renaming it only on success, and by adding a row-count check before restoring in the recovery guide.

### Mohammed Laidi (`mlaidi`) — Frontend
- **Built:** all SPA pages (Marketplace, Profile, Public Profile, Friends, Sign In, Sign Up, Status, Privacy Policy, Terms of Service), the design-system tokens and 14 UI components, URL-synced filters and pagination, GDPR modals, client-side validation, and EN/FR/AR translations with RTL.
- **Challenge:** Arabic needed a fully mirrored layout without reloading the page. Solved by updating `document.documentElement.dir` on every language change and giving every directional style an `rtl:` counterpart.

---

## Instructions

### Prerequisites

- Docker Engine and Docker Compose v2 (tested with Docker 29.8–29.9, Compose v5.5–v5.7)
- GNU Make (tested 4.3–4.4), OpenSSL (tested 3.0–3.5) and cURL
- Google Chrome (latest stable); Firefox and Edge are also supported
- For the ELK stack: the host disk must be **less than 90% full** (Elasticsearch requirement), plus about 5 GB for images

### Installation

1. **Clone the repository** (keep the folder name `transcendence`, which the Logstash Nginx parser expects):
   ```sh
   git clone https://github.com/kirkl9tall/transcendence.git
   cd transcendence
   ```

2. **Create the environment files:**
   ```sh
   cp .env.example .env
   cp backend/.env.example backend/.env
   ```
   Replace every password and secret with your own value (for example `openssl rand -hex 32`):
   - `.env`: `POSTGRES_PASSWORD`, `GRAFANA_ADMIN_PASSWORD`, `ELASTIC_PASSWORD`, `KIBANA_PASSWORD`, `KIBANA_ENCRYPTION_KEY`, `LOGSTASH_PASSWORD`
   - `backend/.env`: `JWT_SECRET`, and the database password inside `DATABASE_URL` and `DIRECT_URL`. It must be the same as `POSTGRES_PASSWORD` in `.env`.

   The backend reads only `backend/.env`. Emails go to the local Mailpit inbox by default (`SMTP_HOST=mailpit`, `SMTP_PORT=1025`).

3. **Generate the self-signed TLS certificate** (`make up` and `make install` also do this automatically if it is missing):
   ```sh
   make certs
   ```

4. **Start the application with a single command:**
   ```sh
   make up        # app, database, backups, monitoring, Mailpit
   make install   # everything above + the ELK stack and its setup
   ```

### Service URLs

| URL | Service | Access |
|---|---|---|
| `https://localhost:8443` | CampusCart | Main entry point |
| `http://localhost:8080` | HTTP | Redirects to `https://localhost:8443` |
| `http://127.0.0.1:3001` | Grafana | User `admin`, password `GRAFANA_ADMIN_PASSWORD` |
| `http://127.0.0.1:9090` | Prometheus | Local only |
| `http://127.0.0.1:9093` | Alertmanager | Local only |
| `http://127.0.0.1:5601` | Kibana (`make install`) | User `elastic`, password `ELASTIC_PASSWORD` |
| `http://127.0.0.1:8085` | cAdvisor | Local only |
| `http://127.0.0.1:8025` | Mailpit | Local inbox for GDPR and alert emails |
| `127.0.0.1:5433` | PostgreSQL | Local only |

### Useful Commands

```sh
make down                                         # stop all containers (data is kept)
make fclean                                       # stop all containers and delete volumes
make backup                                       # create a database dump in backups/
make restore BACKUP_FILE=backups/<file>.dump      # restore a dump (see Docs/disaster-recovery.md)
```

### Browser Support

| Browser | Minimum version | Status |
|---|---|---|
| Google Chrome | 111+ | Supported and tested on every page in EN/FR/AR, desktop and mobile sizes |
| Mozilla Firefox | 128+ | Supported and tested on the same pages and languages |
| Microsoft Edge | 111+ | Supported (Chromium-based, same engine as Chrome) |

Browser-specific notes:
- **Self-signed certificate:** each browser shows a warning on first visit. In Chrome or Edge choose *Advanced → Proceed to localhost*. In Firefox choose *Advanced → Accept the Risk and Continue*.
- **Older browsers:** Tailwind CSS v4 uses modern CSS (`oklch()`, `@property`, `color-mix()`), so browsers older than the versions above display broken styles.
- **Private windows:** the chosen language is saved in `localStorage`, so it is forgotten when a private window closes.

---

## Resources

- 42 `ft_transcendence` subject (v21.2)
- [React](https://react.dev/), [Vite](https://vite.dev/), [Tailwind CSS](https://tailwindcss.com/docs/theme), [react-i18next](https://react.i18next.com/)
- [Express](https://expressjs.com/), [Prisma](https://www.prisma.io/docs), [PostgreSQL 16](https://www.postgresql.org/docs/16/), [Zod](https://zod.dev/), [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/)
- [Nginx](https://nginx.org/en/docs/), [Docker Compose](https://docs.docker.com/compose/), [Prometheus](https://prometheus.io/docs/introduction/overview/), [Grafana provisioning](https://grafana.com/docs/grafana/latest/administration/provisioning/), [Elastic Stack 8.17](https://www.elastic.co/guide/index.html)

### AI Usage

AI assistants (Claude, ChatGPT, Copilot) were used as supervised helpers for:
- **Translations:** drafting French and Arabic strings and checking that all three language files have the same keys.
- **Styling:** refactoring Tailwind `@theme` tokens and `rtl:` variants.
- **Testing:** browser checks of every page in each language, API validation and concurrency tests, and a backup/restore drill.
- **Documentation:** structuring this README and the disaster-recovery guide, and checking them against the code.

Every suggestion was reviewed, adapted and tested by the member responsible for that part, and each member can explain and modify their own work.

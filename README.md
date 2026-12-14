*This project has been created as part of the 42 curriculum by a-khairi, sel-hime, abismail, mlaidi.*

# CampusCart

A peer-to-peer student marketplace built for the **42 Network campuses in Morocco** (**Rabat**, **Khouribga**, **Benguerir**, and **Tétouan**). Built for **ft_transcendence (Subject v21.2)**, CampusCart enables students to publish and browse campus listings, filter and sort items by campus and category, connect with friends and see live online presence, switch seamlessly between English, French, and Arabic (full RTL), and exercise GDPR data export and account erasure rights—all behind an HTTPS Nginx gateway with Prometheus/Grafana monitoring, ELK log aggregation, and automated PostgreSQL backups.

---

## Table of Contents

- [Description](#description)
- [Team Information](#team-information)
- [Project Management](#project-management)
- [Technical Stack & Justifications](#technical-stack--justifications)
- [Database Schema](#database-schema)
- [Features List](#features-list)
- [Modules & Point Breakdown](#modules--point-breakdown)
- [Individual Contributions & Challenges](#individual-contributions--challenges)
- [Instructions & Installation Guide](#instructions--installation-guide)
- [Known Limitations](#known-limitations)
- [Resources & AI Usage Declaration](#resources--ai-usage-declaration)

---

## Description

**CampusCart** solves a concrete campus need: helping 42/1337 students buy, sell, and discover textbooks, electronics, phones, clothing, and footwear within their local campus community without third-party clutter or ads.

### Architecture Overview

```text
Browser (HTTPS :8443 / HTTP :8080 -> 301 redirect)
   │
   ▼
Nginx (Reverse Proxy + TLS Termination + Static Vite SPA)
   ├── /                     ──▶ React 18 SPA (/usr/share/nginx/html, try_files fallback)
   ├── /api/* & /uploads/*   ──▶ Express 4 Backend (http://backend:3000)
   ├── /api/gdpr/confirm-delete ──▶ Express Backend (access_log off to keep tokens out of logs)
   └── /api/metrics          ──▶ 404 (blocked publicly; scraped internally by Prometheus)
         │
         ▼
Express 4 API (Node 20)
   │  metricsMiddleware -> router -> Zod validate -> controller -> service -> Prisma models
   ▼
Prisma 7 (@prisma/adapter-pg) ──▶ PostgreSQL 16 (db:5432, internal network)

Observability, Mail & Backup Pipeline (Docker internal network)
   ├── db, backend, nginx ──(GELF UDP :12201)──▶ Logstash ──▶ Elasticsearch ──▶ Kibana
   ├── Prometheus (:9090) ──(scrape /5s)──────▶ backend, node-exporter, postgres-exporter, cadvisor
   ├── Prometheus ──(alerts)──▶ Alertmanager (:9093) ──(SMTP)──▶ Mailpit (:1025 / UI :8025)
   ├── Grafana (:3001) ──▶ Provisioned Prometheus datasource & 9-panel backend overview
   └── db-backup ──(hourly pg_dump -F c)──▶ ./backups/*.dump (deleted once older than 8 days)
```

### Key Highlights

- **Security & Privacy First:** Bcrypt-hashed passwords (cost 10), JWT stored exclusively in `HttpOnly`, `Secure`, `SameSite=Strict` cookies, magic-byte file verification (`file-type`), Zod validation of every route that accepts body, query, or path input (the GDPR delete/confirm routes verify the password and token in the service layer), and strict PostgreSQL constraints.
- **Same-Origin Reverse Proxy:** Nginx serves both the static SPA and the `/api` backend on `https://localhost:8443`, eliminating CORS complexity and securing client traffic over TLS.
- **Full Observability & DR:** Prometheus metrics, Alertmanager rules, provisioned Grafana dashboards, optional ELK stack with ILM retention + SLM log snapshots, `/status` health dashboard, and automated `pg_dump` backups with documented restore procedures.

---

## Team Information

| Full Name | 42 Login | Role(s) | Core Responsibilities |
|---|---|---|---|
| **Abdelali Khairi** | `a-khairi` | **Product Owner (PO)** & Backend Developer | Defined product backlog and feature priorities; designed Express modular layering; implemented authentication, JWT cookie flow, user profiles, friendship domain, concurrency protections, and presence heartbeat. |
| **Salah-Eddine El Himeur** | `sel-hime` | **Technical Lead / Architect** & Backend Developer | Designed PostgreSQL schema and Prisma 7 ORM models/migrations; implemented product listings, category seeding, search/filter/sort/pagination, Multer + magic-byte upload pipeline, file cleanup utilities, and GDPR export/deletion backend flows. |
| **Abdelilah Ismaili Alaoui** | `abismail` | **Project Manager (PM)** & DevOps Engineer | Coordinated team schedule, risks, and integration; built Docker Compose topology, Nginx HTTPS proxy, `/api/health` & `/api/status`, Prometheus/Grafana/Alertmanager monitoring, ELK log pipeline (ILM/SLM), automated backups, DR docs, CI pipeline, and Makefile. |
| **Mohammed Laidi** | `mlaidi` | **Frontend Developer** | Built the React 18 / Vite SPA, Tailwind CSS v4 `@theme` design system and 14 reusable UI components, Marketplace search/filter UI, Profile/Friends/Modals, client-side validation, EN/FR/AR internationalization, and RTL layout mirroring. |

> **Former contributor:** `yael-bar` worked with the team in October–November 2026 on an experimental Socket.IO chat prototype. The chat was not completed or kept, and no chat module is claimed; only a few lines of their frontend work remain in the final code.

---

## Project Management

- **Workflow & Cadence:** Work was split by domain ownership (Auth/Users/Friends backend, Products/Uploads/GDPR/Prisma backend, React SPA/i18n/Design System frontend, and Docker/Nginx/Monitoring/Logging DevOps). The team held regular sync sessions to align API contracts, resolve cross-stack blockers (such as cookie flags, upload error codes, and status payload shapes), and review integration milestones.
- **Version Control & Branching:** Feature development took place on dedicated branches (e.g., `feat/**`) merged into `main` via Pull Requests after peer code review (180+ merged PRs).
- **Continuous Integration & Quality Gates:** Automated GitHub Actions ([`.github/workflows/ci.yaml`](.github/workflows/ci.yaml)) run on every push and PR to `main`:
  - ESLint checks across both `backend/` and `frontend/`.
  - Full Docker Compose stack build and HTTPS smoke test (`curl -fk https://localhost:8443/api/health`, `/`, `/products`).
- **Tools & Communication:**
  - **Code & Task Tracking:** GitHub repository, branches, Pull Requests, GitHub Issues, and structured operational runbooks (`Docs/`).
  - **Communication:** Discord for daily async coordination and code review discussions, paired with in-person campus syncs.

---

## Technical Stack & Justifications

| Layer | Technologies | Technical Justification |
|---|---|---|
| **Frontend** | **React 18.3.1**, **Vite 7.3.8**, **React Router 7.18.7**, **Axios 1.22.0**, **Lucide React 1.48.0** | React provides component encapsulation and predictable unidirectional state (`AuthContext` + domain hooks). Vite delivers fast HMR in development and optimized static production bundles served directly by Nginx without Node runtime overhead. |
| **Styling & Design System** | **Tailwind CSS 4.3.3** (`@tailwindcss/vite`) with `@theme` design tokens | Chosen over plain CSS because Tailwind v4 compiles semantic CSS custom properties (`--color-primary-*`, `--color-neutral-*`, `--text-*`) into utility classes at build time with zero unused CSS. This prevents stylesheet sprawl, enforces consistent palette/typography across all 14 UI primitives, and simplifies RTL mirroring via logical classes (`ps-*`, `text-start`) and `rtl:` variants. |
| **Internationalization** | **i18next 26.4.2**, **react-i18next 17.0.16**, **i18next-browser-languagedetector 8.2.1** | Enables instant client-side switching across English (`en`), French (`fr`), and Arabic (`ar`) with `localStorage` persistence, URL override (`?lng=`), automatic `dir="rtl"` / `lang` switching, and backend error-code translation. |
| **Backend** | **Node.js 20**, **Express 4.22.3**, **Zod 4.6.7**, **bcrypt 6.0.0**, **jsonwebtoken 9.0.3**, **Multer 2.5.0**, **file-type 16.5.4**, **Nodemailer 10.6.1**, **express-rate-limit 8.7.6**, **escape-html 1.0.3** | Express enables clean middleware composition (`verifyToken` -> `upload` -> `validateFileType` -> Zod `validate` -> controller -> service -> `errorHandler`). Zod enforces strict schema parsing and strips unknown properties. `express-rate-limit` blocks password guessing on login (10 failed attempts per 15 minutes per client IP). Since no chat or game module is claimed, a lightweight 30-second HTTP presence heartbeat was chosen over WebSockets to avoid unnecessary socket state complexity. |
| **Database & ORM** | **PostgreSQL 16** (`postgres:16-alpine`) + **Prisma 7.10** (CLI 7.10.1, `@prisma/client` + `@prisma/adapter-pg` 7.10.0) | PostgreSQL provides ACID transactions (critical for atomic GDPR deletion and `DeleteToken` consumption), strict foreign-key cascades, and expression-based unique indexes (`LEAST`/`GREATEST`) to eliminate bidirectional friendship race conditions. Prisma provides versioned SQL migrations, schema type safety, and parameterized queries preventing SQL injection. |
| **Reverse Proxy & Containers** | **Docker**, **Docker Compose**, **Nginx (`nginx:alpine`)** | Single-command multi-container orchestration; Nginx terminates TLS on `:443` (`8443` host), redirects HTTP `:80` (`8080` host) to HTTPS, blocks external `/api/metrics` scraping, and hides backend/DB containers inside the private Docker network. |
| **Monitoring & Logging** | **Prometheus v3.5.0**, **Alertmanager v0.28.1**, **Grafana 11.6.0**, **node-exporter**, **postgres-exporter**, **cAdvisor**, **ELK 8.17.0** (Elasticsearch, Logstash, Kibana), **Mailpit** | `prom-client` instruments HTTP throughput, route-normalized latency histograms, and user/product gauges. Grafana provisions dashboards automatically from code. Logstash ingests container logs over GELF UDP, parses Nginx access logs, and indexes into Elasticsearch with 7-day ILM retention backed by 30-day SLM filesystem snapshots. |

---

## Database Schema

PostgreSQL 16 database managed by Prisma (`backend/prisma/schema.prisma`) across 12 versioned migrations.

### Entity Relationship Diagram

```text
+-----------------------+       1:N       +-----------------------+       N:1       +-------------------+
|         users         |◄────────────────|       products        |────────────────►|    categories     |
+-----------------------+                 +-----------------------+                 +-------------------+
| id (UUID, PK)         |                 | id (UUID, PK)         |                 | id (SERIAL, PK)   |
| email (VARCHAR, UQ)   |                 | seller_id (UUID, FK)  |                 | name (VARCHAR,UQ) |
| password_hash         |                 | category_id (INT, FK) |                 +-------------------+
| username (VARCHAR,UQ) |                 | title (VARCHAR 120)   |
| first_name / last_name|                 | description (TEXT)    |
| avatar_url / bio      |                 | price (DECIMAL 10,2)  |       1:N       +-------------------+
| phone / campus (ENUM) |                 | location (Campus)     |────────────────►|  product_images   |
| last_seen_at          |                 | created_at/updated_at |                 +-------------------+
| gdpr_consent_at       |                 +-----------------------+                 | id (SERIAL, PK)   |
| created_at/updated_at |                                                           | product_id (FK)   |
+-----------------------+                                                           | url (VARCHAR 500) |
     │           │                                                                  | created_at        |
     │           │ 1:N (ON DELETE SET NULL)                                         +-------------------+
     │           ▼
     │     +-----------------------+          +---------------------------+
     │     |     gdpr_requests     |          |        DeleteToken        |
     │     +-----------------------+          +---------------------------+
     │     | id (UUID, PK)         |          | id (SERIAL, PK)           |
     │     | user_id (UUID, FK?)   |          | userId (UUID, UNIQUE)     |
     │     | request_type (ENUM)   |          | token (VARCHAR 64, UQ)    |
     │     | status (ENUM)         |          | expiresAt (TIMESTAMP)     |
     │     | created_at            |          | createdAt (TIMESTAMP)     |
     │     | completed_at          |          +---------------------------+
     │     +-----------------------+
     │
     │ M:N Self-Referential (requester_id & addressee_id -> users.id ON DELETE CASCADE)
     ▼
+-------------------------------------------------------------------------+
|                               friendships                               |
+-------------------------------------------------------------------------+
| id (UUID, PK)                                                           |
| requester_id (UUID, FK -> users.id)                                     |
| addressee_id (UUID, FK -> users.id)                                     |
| status (FriendshipStatus: PENDING | ACCEPTED)                           |
| created_at / updated_at                                                 |
| UNIQUE (requester_id, addressee_id)                                     |
| UNIQUE INDEX friendships_unordered_pair_key ON                          |
|   (LEAST(requester_id, addressee_id), GREATEST(requester_id, addressee_id)) |
+-------------------------------------------------------------------------+
```

### Enums & Table Details

- **Enums:**
  - `Campus`: `KHOURIBGA`, `BENGUERIR`, `TETOUAN`, `RABAT`
  - `FriendshipStatus`: `PENDING`, `ACCEPTED`
  - `GdprRequestType`: `EXPORT`, `DELETE`
  - `GdprRequestStatus`: `PENDING`, `COMPLETED`, `FAILED`

| Table (Model) | Key Columns & Types | Relations & Foreign Keys | Constraints, Indexes & Delete Rules |
|---|---|---|---|
| `users` (`User`) | `id` (`UUID` PK), `email` (`VARCHAR(255)`), `password_hash` (`VARCHAR(255)`), `username` (`VARCHAR(30)`), `first_name` / `last_name` (`VARCHAR(50)`), `avatar_url` (`VARCHAR(500)`), `bio` (`TEXT`), `phone` (`VARCHAR(20)`, required), `campus` (`Campus`), `last_seen_at` (`TIMESTAMP(3)`), `gdpr_consent_at` (`TIMESTAMP(3)`), `created_at` / `updated_at` (`TIMESTAMP(3)`) | Parent to `products`, `friendships` (as requester & addressee), `gdpr_requests` | `UNIQUE(email)`, `UNIQUE(username)`. Deleting a user cascades to `products` and `friendships`, and sets `gdpr_requests.user_id` to `NULL`. |
| `categories` (`Category`) | `id` (`SERIAL` PK), `name` (`VARCHAR(50)`) | Parent to `products` (`1:N`) | `UNIQUE(name)`. Default FK behavior (`ON DELETE RESTRICT` in SQL). Seeded via `backend/add_category.js` (`books`, `electronics`, `phones`, `clothes`, `shoes`). |
| `products` (`Product`) | `id` (`UUID` PK), `seller_id` (`UUID`), `category_id` (`INT`), `title` (`VARCHAR(120)`), `description` (`TEXT`), `price` (`DECIMAL(10,2)`), `location` (`Campus`), `created_at` / `updated_at` (`TIMESTAMP(3)`) | `seller_id` → `users.id`; `category_id` → `categories.id`; parent to `product_images` | `ON DELETE CASCADE` from `users`; `INDEX(seller_id)`, `INDEX(category_id)`. |
| `product_images` (`ProductImage`) | `id` (`SERIAL` PK), `product_id` (`UUID`), `url` (`VARCHAR(500)`), `created_at` (`TIMESTAMP(3)`) | `product_id` → `products.id` | `ON DELETE CASCADE` when parent product is deleted. The auto-increment `id` keeps images in upload order (`ORDER BY id`); image ids are internal and never exposed in URLs, so a UUID is not needed. |
| `friendships` (`Friendship`) | `id` (`UUID` PK), `requester_id` (`UUID`), `addressee_id` (`UUID`), `status` (`FriendshipStatus`), `created_at` / `updated_at` (`TIMESTAMP(3)`) | `requester_id` → `users.id`; `addressee_id` → `users.id` | `ON DELETE CASCADE` on both FKs; ordered `UNIQUE(requester_id, addressee_id)` plus functional `UNIQUE INDEX "friendships_unordered_pair_key"` on `(LEAST(requester_id, addressee_id), GREATEST(requester_id, addressee_id))` to block concurrent reversed duplicates. |
| `gdpr_requests` (`GdprRequest`) | `id` (`UUID` PK), `user_id` (`UUID` nullable), `request_type` (`GdprRequestType`), `status` (`GdprRequestStatus`), `created_at` / `completed_at` (`TIMESTAMP(3)`) | `user_id` → `users.id` | `ON DELETE SET NULL` preserves anonymized GDPR audit records after user erasure. |
| `DeleteToken` (`DeleteToken`) | `id` (`SERIAL` PK), `userId` (`UUID`), `token` (`VARCHAR(64)`), `expiresAt` (`TIMESTAMP(3)`), `createdAt` (`TIMESTAMP(3)`) | Application-level reference to `users.id` | `UNIQUE(userId)`, `UNIQUE(token)`. Stores SHA-256 hash of 32-byte deletion confirmation token (15-minute TTL). |

---

## Features List

| Feature | Owner(s) | Behavior & Implementation |
|---|---|---|
| **Authentication & Session Cookies** | `a-khairi`, `mlaidi` | Sign up (`POST /api/auth/register`) with GDPR consent check, strong password validation, and bcrypt hashing (cost 10); Sign in (`POST /api/auth/login`) issuing a 1h JWT inside an `HttpOnly`, `Secure`, `SameSite=Strict` cookie; Logout (`POST /api/auth/logout`) clearing presence and cookie; Session hydration via `GET /api/auth/me` gated by `campuscart_has_session` flag. |
| **User Profiles & Avatar Upload** | `a-khairi`, `sel-hime`, `mlaidi` | Public profile (`GET /api/users/:id`) displaying username, name, avatar, phone, online dot, and listings without exposing private `email`. Private profile editing (`PUT /api/users/me`) updates details and uploads/replaces/removes avatars with old file cleanup. |
| **Friends & Live Presence** | `a-khairi`, `mlaidi` | Send request (`POST /api/friends/requests`), accept/decline (`PUT /api/friends/requests/:id`), cancel/unfriend (`DELETE /api/friends/:id`), list friends & pending requests, and check pairwise state (`GET /api/friends/checkisfriend/:id`). Protected against bidirectional race conditions at DB level (`LEAST/GREATEST` index + `409`). Online status updated every 30s (`POST /api/auth/heartbeat`, 64s active window). |
| **Marketplace Search, Filter, Sort & Pagination** | `sel-hime`, `mlaidi` | Debounced case-insensitive substring search across title and description (Prisma `contains` + `mode: "insensitive"`, i.e. `ILIKE`), campus filter (`RABAT`, `KHOURIBGA`, `BENGUERIR`, `TETOUAN`), category pills, sorting (`Default`, `price_asc`, `price_desc`), and 12-item pagination synchronized with URL query parameters (`useSearchParams`). |
| **Listings & Image Upload Pipeline** | `sel-hime`, `mlaidi` | Authenticated listing creation (`POST /api/products`) supporting up to 6 images (`JPEG`, `PNG`, `WebP`, max 5 MB each) verified via MIME type and `file-type` magic bytes, with automatic orphan cleanup on validation/DB failure and image deletion on listing removal (`DELETE /api/products/:id`). |
| **Design System & Reusable UI Kit** | `mlaidi` | Tailwind v4 `@theme` palette (`primary`, `neutral`, `success`, `danger`, `warning`) and typography tokens (`display`, `title`, `body`, `caption`), centralized icon sizing/tones (`Icon.jsx`), and 14 reusable components (`Button`, `Card`, `Modal`, `FormField`, `Select`, `Textarea`, `Checkbox`, `Badge`, `Avatar`, `FilterPill`, `FormError`, `EmptyState`, `AuthCardLayout`, `Pagination`). |
| **Multi-Language (i18n) & RTL** | `mlaidi` | Full English, French, and Arabic translations (318 synchronized keys across `en.json`, `fr.json`, `ar.json`, including legal pages and backend error codes), language switcher, persistent preference, and automatic `dir="rtl"` + layout mirroring for Arabic. |
| **GDPR Export, Erasure & Legal Pages** | `sel-hime`, `mlaidi` | Account Settings JSON export (`GET /api/gdpr/export`: profile, listings with images, friendships with the other user's id/username only, and GDPR request history; excludes `passwordHash` and token hashes) + email notification; password-gated deletion request (`DELETE /api/gdpr`) sending a 15-min hashed confirmation link (`GET/POST /api/gdpr/confirm-delete`) that atomically deletes user, products, friendships, uploaded files, and clears cookies while anonymizing audit logs. Accessible Privacy Policy (`/privacypolicy`) and Terms of Service (`/termsofservice`) linked in footer and signup. |
| **Health, Backups/DR** | `abismail` | Container healthchecks, `/api/health` liveness, `/api/status` DB ping (`SELECT 1` -> `200 ok` / `503 degraded`), live `/status` UI polling every 5s, hourly automated `pg_dump -F c` (`db-backup`, atomic `.tmp` rename, dumps deleted once older than 8 days), `make backup` / `make restore`, and [`Docs/disaster-recovery.md`](Docs/disaster-recovery.md). |
| **Monitoring & Log Management** | `abismail` | Prometheus scraping `/api/metrics` (blocked externally by Nginx), node/postgres/cAdvisor exporters, Alertmanager (`BackendDown`, `HighHeapUsage`) -> Mailpit, provisioned Grafana 9-panel dashboard, and ELK 8.17.0 stack (GELF UDP -> Logstash (grok parsing of Nginx access logs) -> secured Elasticsearch with 7-day ILM + 30-day SLM snapshots -> Kibana). |

---

## Modules & Point Breakdown

CampusCart targets **16 points** across **12 modules** (**4 Major × 2 pts = 8 pts** + **8 Minor × 1 pt = 8 pts**), exceeding the mandatory **14-point minimum** by a **2-point buffer/bonus**.

| # | Category | Module (Subject v21.2 Ref) | Type | Pts | Developer(s) | Implementation & Justification |
|---:|---|---|---|---:|---|---|
| 1 | Web (`IV.1`) | **Use a framework for both the frontend and backend** | Major | **2** | `a-khairi`, `sel-hime`, `mlaidi` | React 18 SPA (Vite + React Router) for structured client views/hooks and Express 4 MVC-layered REST API for routing, validation, and services. |
| 2 | Web (`IV.1`) | **Use an ORM for the database** | Minor | **1** | `sel-hime` | Prisma 7 (`@prisma/client` + `@prisma/adapter-pg`) managing schema modeling, relational queries, transactions, and 12 versioned PostgreSQL migrations. |
| 3 | Web (`IV.1`) | **Custom-made design system** | Minor | **1** | `mlaidi` | `@theme` color/typography tokens in `App.css`, `getIconStyle` icon system (`Icon.jsx`), and 14 reusable UI primitives in `frontend/src/components/ui/` used consistently across pages. |
| 4 | Web (`IV.1`) | **Implement advanced search functionality** | Minor | **1** | `sel-hime`, `mlaidi` | Case-insensitive keyword search (`title`/`description`), campus & category filters, newest-first (default) and price ascending/descending sorting, and 12-per-page pagination persisted in URL query params. |
| 5 | User Mgmt (`IV.3`) | **Standard user management and authentication** | Major | **2** | `a-khairi`, `sel-hime`, `mlaidi` | Secure email/password auth (bcrypt + HttpOnly JWT), profile updates, avatar upload with default fallback, public/private profile pages, friends workflow, and live online status heartbeat. |
| 6 | A11y & i18n (`IV.2`) | **Support for multiple languages (3+ languages)** | Minor | **1** | `mlaidi` | `i18next` system with 3 complete translations (English, French, Arabic — 318 keys each), language switcher in header/mobile drawer, and translated error codes + legal pages. |
| 7 | A11y & i18n (`IV.2`) | **Right-to-left (RTL) language support** | Minor | **1** | `mlaidi` | Selecting Arabic dynamically switches `<html dir="rtl" lang="ar">`, flips directional icons (`rtl:rotate-180`), and mirrors layout alignment/spacing across pages and modals. |
| 8 | A11y & i18n (`IV.2`) | **Support for additional browsers** | Minor | **1** | Team | Built to Vite `'baseline-widely-available'` and standard CSS/DOM APIs. Supported: **Chrome** (required), plus **Firefox** and **Edge**; tested browsers, minimum versions, and known limitations are documented in [Browser Support & Known Limitations](#browser-support--known-limitations). |
| 9 | DevOps (`IV.7`) | **Infrastructure for log management using ELK** | Major | **2** | `abismail` | Elasticsearch, Logstash, and Kibana 8.17.0 (`elk` profile): GELF log shipping (`db`, `backend`, `nginx`), grok parsing, `xpack.security`, 7-day ILM retention, 30-day SLM snapshots, and an imported Kibana dashboard (`monitoring/kibana/dashboards.ndjson`). |
| 10 | DevOps (`IV.7`) | **Monitoring system with Prometheus and Grafana** | Major | **2** | `abismail` | Prometheus scraping backend `/api/metrics`, `node-exporter`, `postgres-exporter`, and `cadvisor`; Alertmanager alerting rules; and secured Grafana with auto-provisioned 9-panel dashboard. |
| 11 | DevOps (`IV.7`) | **Health check, automated backups & DR** | Minor | **1** | `abismail` | Docker healthchecks, `/api/health`, `/api/status` DB ping, live `/status` UI, automated hourly `pg_dump` container (`backups/backup.sh`), `make backup`/`restore`, and DR runbook. |
| 12 | Data (`IV.8`) | **GDPR compliance features** | Minor | **1** | `sel-hime`, `mlaidi` | JSON data export (`GET /api/gdpr/export`), password-verified deletion request (`DELETE /api/gdpr`), 15-min email confirmation token flow, cascading DB + disk cleanup, and confirmation emails. |
| | | **TOTAL** | **4M + 8m** | **16** | | **16 points (14 mandatory + 2 buffer)** |

> **Modules Explicitly Not Claimed:** Two-Factor Authentication (removed in commit `f23f4ab` and migration `20261206175000_remove_two_factor_fields`), File Upload & Management (uploads cover JPEG/PNG/WebP images only, without document formats or progress bars), Real-time WebSockets/Chat, Notification System, OAuth 2.0, Public API, Microservices, AI, Gaming, and Blockchain.

---

## Individual Contributions & Challenges

### Abdelali Khairi (`a-khairi`) — Product Owner & Backend Developer
- **Contributions:** Structured the Express route/validator/controller/service architecture; implemented registration, login, logout, HttpOnly/Secure/SameSite JWT cookies, and `verifyToken` middleware; built public/private user profile APIs, presence heartbeat (`presence.service.js`, `presence.routes.js`), and the complete friendship domain (`friends.routes.js`, `friend.controller.js`, `friend.service.js`, `friends.model.js`).
- **Challenges & Solutions:**
  - *Bidirectional Friendship Race Condition:* Concurrent `POST /api/friends/requests` calls from User A → B and User B → A could bypass application-level `checkship()` checks and insert two opposing rows when only `@@unique([requesterId, addresseeId])` existed. Solved by adding a PostgreSQL functional unique index `friendships_unordered_pair_key` on `(LEAST("requester_id", "addressee_id"), GREATEST("requester_id", "addressee_id"))` (deduplicating pre-existing pairs first) and catching Prisma `P2002` to return HTTP `409 Conflict`.

### Salah-Eddine El Himeur (`sel-hime`) — Technical Lead & Backend Developer
- **Contributions:** Authored and maintained the Prisma 7 schema (`schema.prisma`), `@prisma/adapter-pg` setup, migrations, and category initializer (`add_category.js`); built product CRUD, search/filter/sort/pagination (`product.service.js`, `product.validator.js`); implemented Multer + `file-type` magic-byte upload validation (`upload.js`), `deleteUploadedFiles.js`, centralized `errorHandler.js`; and implemented GDPR export, SHA-256 delete tokens, HTML confirmation endpoints, and Nodemailer notifications (`gdpr.service.js`, `gdpr.controller.js`).
- **Challenges & Solutions:**
  - *Orphaned Files & Atomic Account Erasure:* A naive upload or account deletion could leave orphan images on disk or delete files if the DB transaction failed. Solved by validating files with `file-type` magic bytes and cleaning up staged files automatically in `validate.js` / service `catch` blocks, and wrapping `GdprRequest` completion, `DeleteToken` deletion, and `user.delete` inside `prisma.$transaction` before deleting uploaded media from disk.

### Abdelilah Ismaili Alaoui (`abismail`) — Project Manager & DevOps Engineer
- **Contributions:** Designed the Docker Compose multi-service topology (`docker-compose.yaml`), Nginx TLS reverse proxy (`nginx.conf`, `generate-certs.sh`), `/api/health`, `/api/status`, `/status` frontend page, Prometheus/Alertmanager/Grafana instrumentation (`metrics.js`, `alerts.yml`, provisioned dashboard), ELK logging pipeline (`logstash.conf`, ILM/SLM policies, Kibana dashboards), `backups/backup.sh`, `Docs/disaster-recovery.md`, `makefile`, and GitHub Actions CI.
- **Challenges & Solutions:**
  - *Silent Backup Failures & Log Retention Ordering:* Early `pg_dump` failures under `set -e` left empty `.dump` files that could wipe data on restore, and Logstash created indices before ILM/SLM policies existed. Solved by writing dumps to `*.tmp` and atomically renaming with `mv` only on exit 0, adding pre-restore row inspection to the DR runbook, ordering `make install` to run `elk-snapshots` before `elk-ilm` (`wait_for_snapshot`), and blocking case-insensitive `/api/metrics` leaks with `location ~* ^/api/+metrics`.

### Mohammed Laidi (`mlaidi`) — Frontend Developer
- **Contributions:** Built the React 18 SPA (`frontend/src/`) including Marketplace, Profile, Public Profile, Friends, SignIn, SignUp, Status, Privacy Policy, and Terms of Service pages; crafted the `@theme` design system tokens (`App.css`) and 14 reusable UI primitives (`components/ui/`); built URL-synced filtering/pagination, optimistic friend actions with rollback, GDPR export/deletion modals, client upload validation, and EN/FR/AR i18n (`318` keys per locale) with RTL mirroring.
- **Challenges & Solutions:**
  - *Seamless LTR/RTL Mirroring & Preventing 401 Console Noise:* Unauthenticated visitors calling `/auth/me` on mount generated noisy `401` errors in Chrome DevTools, and Arabic mode required mirroring asymmetrical spacing/icons without reloading. Solved by storing a non-sensitive `campuscart_has_session` hint in `localStorage` to skip `/auth/me` when signed out, wiring `i18n.on('languageChanged')` to toggle `document.documentElement.dir`, and auditing all layout utilities with `rtl:` counterparts and `rtl:rotate-180` directional icons.

---

## Instructions & Installation Guide

### Prerequisites

- **Docker Engine** & **Docker Compose v2** (`docker compose`, with `up --wait` support). Tested with Docker 29.8 and Compose v5.5.
- **GNU Make** (tested 4.4), **OpenSSL** (tested 3.5) and **cURL**, used for certificate generation and the ELK initialization targets.
- **Google Chrome** (latest stable). **Firefox** and **Edge** are also supported; see [Browser Support & Known Limitations](#browser-support--known-limitations).
- **Free disk space:** the full stack with ELK needs the host disk to stay **below 90% used** (Elasticsearch's default high watermark), plus about 5 GB for images.

### Setup & Single-Command Deployment

1. **Clone the repository:**
   ```sh
   git clone https://github.com/kirkl9tall/transcendence.git
   cd transcendence
   ```
   Keep the folder name `transcendence`. Docker Compose names containers after the folder, and the Logstash pipeline only applies Nginx access-log parsing to the container named `transcendence-nginx-1` (`monitoring/logstash/pipeline/logstash.conf`).

2. **Configure environment files:**
   ```sh
   cp .env.example .env
   cp backend/.env.example backend/.env
   ```
   Edit `.env` and `backend/.env` to set strong credentials (`POSTGRES_PASSWORD`, `JWT_SECRET`, `GRAFANA_ADMIN_PASSWORD`, `ELASTIC_PASSWORD`, `KIBANA_PASSWORD`, `KIBANA_ENCRYPTION_KEY`, `LOGSTASH_PASSWORD`, and `SMTP_HOST=mailpit` / `SMTP_PORT=1025` for local Mailpit testing).
   > **Note:** The database password appears in **three** places and they must match: `POSTGRES_PASSWORD` and `DATABASE_URL` in `.env`, and `DATABASE_URL` (plus `DIRECT_URL`) in `backend/.env`.
   > Generate secrets with `openssl rand -hex 32` (especially `JWT_SECRET`); never reuse a value that was ever committed.
   > Keep `JWT_EXPIRES_IN=1h` without spaces around `=` in `backend/.env`.
   > **Do not run with the example values.** The backend does not reject them at startup. With an unchanged `JWT_SECRET`, anyone who has read `.env.example` can sign a valid session cookie for any user id. The Grafana, PostgreSQL and Elastic passwords are likewise public.
   > The `makefile` starts with `include .env`, so every `make` target fails until `.env` exists.

3. **Generate self-signed TLS certificates (required before starting Nginx):**
   ```sh
   make certs
   # or: sh nginx/certs/generate-certs.sh
   ```

4. **Start the application:**
   Steps 2 and 3 are one-time setup. After them, a single command starts everything.
   - **Standard stack (App + DB + Backups + Prometheus/Grafana/Alertmanager + Mailpit) — single command:**
     ```sh
     docker compose up --build -d
     # or using Makefile:
     make up
     ```
   - **Full stack including ELK (`elasticsearch`, `logstash`, `kibana` + ILM/SLM/dashboards setup):**
     ```sh
     make install
     ```
     *(Elasticsearch refuses to create indices when the host disk is more than 90% used. Kibana then stays unhealthy and `make install` stops, so check `df -h /` first. `vm.max_map_count` adjustment is not required.)*

### Service URLs & Ports

| URL / Address | Service | Access / Notes |
|---|---|---|
| `https://localhost:8443` | **CampusCart Web App** | Main HTTPS entry point (accept the self-signed certificate warning in Chrome) |
| `http://localhost:8080` | HTTP Redirect | `301` redirect to `https://localhost:8443` |
| `http://127.0.0.1:3001` | **Grafana** | Localhost-only; user `admin`, password from `GRAFANA_ADMIN_PASSWORD` |
| `http://127.0.0.1:9090` | **Prometheus** | Localhost-only metrics & alerts UI |
| `http://127.0.0.1:9093` | **Alertmanager** | Localhost-only alert routing |
| `http://127.0.0.1:5601` | **Kibana** *(ELK profile)* | Localhost-only; user `elastic`, password from `ELASTIC_PASSWORD` |
| `http://127.0.0.1:8085` | **cAdvisor** | Localhost-only container resource metrics |
| `http://127.0.0.1:8025` | **Mailpit** | Localhost-only inbox capturing GDPR & Alertmanager emails |
| `127.0.0.1:5433` | **PostgreSQL** | Localhost-only DB port (`backend` connects internally via `db:5432`) |

### Browser Support & Known Limitations

| Browser | Minimum version | How it was tested |
|---|---|---|
| **Google Chrome** | 111+ (tested 158) | Every route in EN/FR/AR, signed in and signed out, desktop and mobile viewports, with the DevTools console checked for errors (automated with Playwright). |
| **Mozilla Firefox** | 128+ (tested 159) | Same route and language matrix as Chrome (Playwright). No console errors; layout, RTL, and language switching behave the same. |
| **Microsoft Edge** | 111+ | Chromium-based, same rendering and JavaScript engine as Chrome, so the Chrome results apply. |
| **Safari** | 16.4+ | Not tested by the team, so not claimed as supported. |

**Known limitations:**
- **Older browsers:** The Tailwind CSS v4 output uses modern CSS (`oklch()` colors, `@property`, `color-mix()`), so browsers below the minimum versions above show broken styling.
- **Self-signed certificate:** Each browser shows its own warning page. In Chrome or Edge click *Advanced → Proceed to localhost*. In Firefox click *Advanced → Accept the Risk and Continue*.
- **Language preference in private windows:** The language choice is saved in `localStorage`, so private windows forget it when they close.
- **GDPR export download:** `frontend/src/utils/downloadJson.js` revokes the Blob URL right after `link.click()`, so very old Firefox or Safari versions may cancel the download. Current versions download it normally.
- **Expired sessions:** The session cookie expires after `JWT_EXPIRES_IN` (1h). After that, the next API call returns `401` and the browser logs it in the Network/Console panel as `Failed to load resource`. This is the browser's network log, not a JavaScript error, and signing in again clears it.

### Useful Operations & Linting

```sh
make backup                                        # Create a manual PostgreSQL dump in backups/
make restore BACKUP_FILE=backups/<filename>.dump   # Restore a verified dump (see Docs/disaster-recovery.md)
make down                                          # Stop default stack (keeps volumes)
make fclean                                        # Stop default stack and remove volumes
docker compose --profile elk down -v               # Tear down including ELK containers and es_data volume

# Run ESLint checks (inside backend/ or frontend/ with dependencies installed)
cd backend && npm run lint
cd frontend && npm run lint
```

---

## Known Limitations

The data-related limitations below (export scope, public image URLs, backups) are also described in the [Privacy Policy](https://localhost:8443/privacypolicy):

- **GDPR export is incomplete:** `GET /api/gdpr/export` does not include the last-seen timestamp or `updated_at`, and contains image URLs rather than the image files themselves.
- **Email and username are immutable from the UI:** `PUT /api/users/me` only accepts first/last name, phone, campus, bio and avatar.
- **Uploaded images are public by URL:** `/uploads/*` is served without authentication; a file stays reachable until its listing or the owner's account is deleted.
- **Backups and log snapshots are unencrypted and on-host:** `./backups/*.dump` (deleted once older than 8 days) and the Elasticsearch SLM snapshots in `./snapshots` (30-day retention) live on the same machine, with no off-site copy. Uploaded images are not backed up.
- **Self-signed TLS certificate:** browsers show a certificate warning; traffic is still encrypted.
- **Online status is public:** `GET /api/users/:id` and `GET /api/products` need no login, and they return each user's or seller's online state. The product list also returns the seller's exact `lastSeenAt` timestamp.
- **Rate limiting covers login only:** `POST /api/auth/login` allows 10 failed attempts per 15 minutes per client IP (`express-rate-limit`, successful logins not counted, `429 RATE_LIMITED`). Registration and GDPR email requests (`DELETE /api/gdpr`, `GET /api/gdpr/export`) are not limited.
- **No extra HTTP security headers:** neither Express nor Nginx sets CSP, HSTS, `X-Frame-Options` or `X-Content-Type-Options`, and Express still sends `X-Powered-By`.
- **Sessions are not revoked server-side:** logout clears the cookie, but a copied JWT stays valid until it expires (`JWT_EXPIRES_IN`).

---

## Resources & AI Usage Declaration

### Technical References & Documentation

- **42 Curriculum:** `ft_transcendence` Subject (Version 21.2)
- **Frontend & UI:** [React 18 Docs](https://react.dev/), [Vite Documentation](https://vite.dev/), [Tailwind CSS v4 Theme & RTL Docs](https://tailwindcss.com/docs/theme), [i18next / react-i18next Documentation](https://react.i18next.com/)
- **Backend & Security:** [Express.js Guide](https://expressjs.com/), [Prisma 7 ORM & PostgreSQL Adapter Docs](https://www.prisma.io/docs), [PostgreSQL 16 Expression Indexes (`LEAST`/`GREATEST`)](https://www.postgresql.org/docs/16/indexes-expressional.html), [Zod Validation](https://zod.dev/), [OWASP Session Management & File Upload Cheat Sheets](https://cheatsheetseries.owasp.org/)
- **DevOps & Observability:** [Nginx SSL & Reverse Proxy Docs](https://nginx.org/en/docs/), [Docker Compose Specification](https://docs.docker.com/compose/), [Prometheus & Alertmanager Docs](https://prometheus.io/docs/introduction/overview/), [Grafana Provisioning](https://grafana.com/docs/grafana/latest/administration/provisioning/), [Elastic Stack 8.17 (ELK, ILM & SLM)](https://www.elastic.co/guide/index.html)

### AI Usage Declaration

In accordance with **Chapter I (AI Instructions)** of the subject, AI assistants (Claude, ChatGPT, and Copilot) were used as productivity and review aids under developer supervision:
- **UI & i18n:** Translating French/Arabic locale keys (`frontend/src/translate/`), checking key parity across the three locales, and refactoring Tailwind CSS `@theme` tokens and `rtl:` utility variants.
- **Pre-defense audit & testing:** Running an end-to-end audit of a fresh clone: Playwright browser checks of every route in EN/FR/AR (Chrome and Firefox), API security, validation and race-condition tests, and a backup/restore drill. The AI also reported findings with file references; each finding was reviewed, and fixes were applied only after team approval.
- **Documentation:** Structuring this `README.md`, reviewing disaster-recovery edge cases (`Docs/disaster-recovery.md`), and checking README claims against the code, lockfiles, and git history.

AI was not used to generate features that the team cannot explain. Every AI suggestion (translations, CSS token refactors, configuration and documentation changes) was read, adapted to CampusCart's architecture, and tested by the responsible member, so each contributor can explain and modify their own work during evaluation.
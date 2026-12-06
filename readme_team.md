# CampusCart — Team Responsibilities & 16-Point Defense Roadmap

This file records team responsibilities, currently validated module points (**12 / 14**), and the exact fixes required to reach **16 points** (**14 mandatory + 2 bonus/buffer**).

---

## Team

| Member | 42 login | Role | Responsibilities |
|---|---|---|---|
| Abdelali Khairi | `a-khairi` | Product Owner / Backend | Express structure, authentication, JWT, profile API, friends API, presence heartbeat, validation & API docs |
| Salah-Eddine El Himeur | `sel-hime` | Technical Lead / Backend | Prisma/PostgreSQL, products/categories, search/filter/pagination, GDPR, upload backend & cleanup |
| Abdelilah Ismaili Alaoui | `abismail` | Project Manager / DevOps | Docker Compose, Nginx HTTPS, health/status APIs & `/status` page, ELK, Prometheus, Grafana, Alertmanager, backups & Make targets |
| Mohammed Laidi | `mlaidi` | Developer / Frontend | React/Vite UI, 14 reusable UI components, marketplace pages, friends/GDPR UI, i18n, RTL & upload UI |

---

## Project Management

- Feature work is divided by backend, frontend, and DevOps ownership.
- GitHub branches, pull requests, and merge commits track all changes.
- Every team member must be able to explain their own code and perform live-coding modifications during evaluation.
- **Subject minimum:** `14 points`. **Target with buffer:** `16 points` (`12 validated now + 4 points from targeted fixes/polish`).

---

## Module Score Roadmap (12 Validated → 16 Target)

| # | Member(s) | Module (Subject Ref) | Type | Pts | Current Status | What Needs to Be Fixed / Completed |
|---:|---|---|---|---:|---|---|
| 1 | Abdelali, Salah, Mohammed | Framework for frontend and backend (`IV.1`) | Major | 2 | ✅ **PASS (2)** | Complete — Express 4 + React 18 / Vite 5 |
| 2 | Abdelali (+ Mohammed) | Standard user management & auth (`IV.3`) | Major | 2 | ✅ **PASS (2)** | Complete — profile, avatar, friends (`checkisfriend`, accept/decline/cancel/remove), presence heartbeat |
| 3 | Salah | Use an ORM (`IV.1`) | Minor | 1 | ✅ **PASS (1)** | Complete — Prisma 7 schema, migrations & models (add demo data to `seed.js` for defense) |
| 4 | Salah + Mohammed | Advanced search (`IV.1`) | Minor | 1 | ✅ **PASS (1)** | Complete — search, campus/category filters, price sort, pagination |
| 5 | Abdelilah | Health/status & automated backups/DR (`IV.7`) | Minor | 1 | ✅ **PASS (1)** | Complete — `/api/health`, `/api/status`, `/status` UI, `db-backup`, `make backup`/`restore` |
| 6 | Abdelilah | Prometheus & Grafana (`IV.7`) | Major | 2 | ✅ **PASS (2)** | Complete — `/api/metrics`, exporters, dashboard, `alerts.yml` (add receiver in `alertmanager.yml` to polish) |
| 7 | Abdelilah | ELK log management (`IV.7`) | Major | 2 | ✅ **PASS (2)** | Complete — Elasticsearch, Logstash, Kibana, xpack security, ILM via `make install` |
| 8 | Team | Additional browsers (`IV.2`) | Minor | 1 | ✅ **PASS (1)** | Chrome, Firefox, Brave tested (re-test GDPR and i18n/RTL across browsers after fixes; optionally add Edge) |
| 9 | Salah + Mohammed | GDPR compliance (`IV.8`) | Minor | 1 | ❌ **FIX → +1** | Configure SMTP and verify the full export/deletion browser flow and tests |
| 10 | Mohammed | Custom-made design system (`IV.1`) | Minor | 1 | ⚠️ **DOC → +1** | 14 UI components already exist in `frontend/src/components/ui/` — document palette, typography & components in `README.md` |
| 11 | Mohammed | Multiple languages (`IV.2`) | Minor | 1 | ❌ **FIX → +1** | `en.json`/`fr.json`/`ar.json` have matching keys; translate `PrivacyPolicy` & `TermsOfService` (remove hardcoded English) |
| 12 | Mohammed | Right-to-left (RTL) support (`IV.2`) | Minor | 1 | ❌ **FIX → +1** | Remove `dir="ltr"` on `PrivacyPolicy` & `TermsOfService` after translating, and verify full RTL mirroring on every page |
| | **Current Validated** | | | **12** | **2 pts below minimum** | |
| | **After Fix #9 + one of #10–#12** | | | **14** | **Minimum reached** | Validate GDPR and one additional module |
| | **After Fix #9–#12** | | | **16** | **14 + 2 Bonus/Buffer** | Safe margin if any single module is contested during evaluation |

---

## Exact Fix Checklist to Reach 16 Points

### Step 1: Reach 14 Points (Mandatory Minimum)

#### Fix A — End-to-End GDPR Account Deletion (`+1 pt` → 13 pts) — Owners: `Salah` + `Mohammed`
- **Problem:**
  1. The client and backend delete routes now match, and the controller/service use `PUBLIC_BASE_URL`, escape the confirmation token, record failed email delivery, and clean up user images.
  2. The remaining requirement is valid SMTP configuration and verification of the full browser flow and tests.
- **What to fix:**
  1. Set valid SMTP credentials in the deployment environment.
  2. Test the full browser flow (Download JSON Export → Request Delete → Click Email Link → Confirm Delete) and run the GDPR tests.

---

### Step 2: Reach 16 Points (2-Point Buffer / Bonus)

#### Fix C — Custom-Made Design System (`+1 pt` → 14 pts) — Owner: `Mohammed`
- **Current state:** You already have **14 reusable UI components** in `frontend/src/components/ui/` (`AuthCardLayout`, `Avatar`, `Badge`, `Button`, `Card`, `Checkbox`, `EmptyState`, `FilterPill`, `FormError`, `FormField`, `Modal`, `Pagination`, `Select`, `Textarea`), Tailwind `@theme` typography (`Inter`) in `frontend/src/App.css`, and Lucide React icons.
- **What to do:**
  1. Define explicit design tokens (primary/secondary/semantic color variables and typography scale) in `frontend/src/App.css` (`@theme`) and ensure all pages use the `components/ui` primitives consistently.
  2. Add a **Design System** subsection to `README.md` documenting the color palette, typography, icon set, and list of 14 reusable components with justification.

#### Fix D — Complete Multiple Languages (`+1 pt` → 15 pts) — Owner: `Mohammed`
- **Current state:** `en.json`, `fr.json`, and `ar.json` contain **391 matching leaf keys** (`0` missing keys) with a working language switcher in `Header.jsx`.
- **What to fix:**
  1. Move all text in [PrivacyPolicy/index.jsx](frontend/src/pages/PrivacyPolicy/index.jsx) and [TermsOfService/index.jsx](frontend/src/pages/TermsOfService/index.jsx) into `en.json`, `fr.json`, and `ar.json` and render them with `useTranslation()` (`t(...)`).
  2. Audit remaining pages (`Status`, `Marketplace`, `Profile`, `UserProfile`, `ProductModal`, `SignIn`, `SignUp`) to confirm zero hardcoded user-facing strings remain (including fallback error strings).

#### Fix E — Complete RTL Support (`+1 pt` → 16 pts) — Owner: `Mohammed`
- **Current state:** [i18n.js](frontend/src/i18n.js#L25-L37) switches `document.documentElement.dir = "rtl"` automatically when Arabic (`ar`) is selected, and core layouts use `rtl:` classes.
- **What to fix:**
  1. Remove hardcoded `dir="ltr"` on line 13 of both `PrivacyPolicy/index.jsx` and `TermsOfService/index.jsx` once their Arabic translations are added.
  2. Check every page (`Home`, `Marketplace`, `Profile`, `UserProfile`, `Status`, modals, `Header`, `Footer`) in Arabic mode for directional icons (arrows/chevrons), paddings/margins (`pl`/`pr` vs `ps`/`pe` or `rtl:` variants), and alignment.

---

### Step 3: Mandatory Defense Polish (No Extra Points, Prevents Evaluation Rejections)

- **`Salah` — Demo Seed (`backend/prisma/seed.js`):** Populate `seed.js` with demo users, categories, and sample products so `make seed` creates a clean demo environment on any fresh database.
- **`Mohammed` — Upload Alignment (`AddProductModal.jsx`):** Update [AddProductModal.jsx](frontend/src/pages/Profile/AddProductModal.jsx#L109) (`accept="image/*"` → `ACCEPTED_IMAGE_ATTR` and `validateImageFile` from `frontend/src/utils/upload.js`) to match `EditProfileModal.jsx` and backend Multer rules (`JPEG/PNG/WebP`, max 5 MB).
- **`Mohammed` — Accessibility (`ProductCard.jsx`):** Make product card selection keyboard-accessible (`role="button"`, `tabIndex={0}`, `onKeyDown` for Enter/Space).
- **`Abdelilah` — Alertmanager & Nginx Port:** Add a real receiver in [alertmanager.yml](monitoring/alertmanager/alertmanager.yml) and verify `make install` (ELK) + `make test` inside Docker.
- **`Team` — Security Hardening:** Review critical items in [readme_attack.md](readme_attack.md) (especially rate limiting on authentication, and re-checking public unauthenticated `GET /api/users/:id`).
- **`Team` — Re-test Matrix:** Run `npm test` in `backend/`, `npm run build` in `frontend/`, and re-verify Chrome + Firefox + Edge/Brave across Friends, GDPR, EN/FR/AR + RTL.

---

## Individual Contributions & Evidence

### Abdelali Khairi (`a-khairi`)
- Implemented Express routing/controller/service structure for authentication.
- Implemented registration, login, HttpOnly JWT cookies, bcrypt password hashing, and logout.
- Implemented public profile, profile update, and friends add/accept/decline/cancel/remove/check/list APIs.
- Implemented online presence tracking (`lastSeenAt` + `presence.service.js` + `POST /api/auth/heartbeat`).
- **Evidence:** [auth.routes.js](backend/src/routes/auth.routes.js), [auth.controller.js](backend/src/controllers/auth.controller.js), [auth.service.js](backend/src/services/auth.service.js), [friends.routes.js](backend/src/routes/friends.routes.js), [presence.routes.js](backend/src/routes/presence.routes.js)

### Salah-Eddine El Himeur (`sel-hime`)
- Maintained the Prisma/PostgreSQL schema and migrations.
- Implemented categories, products, Zod listing validation, image association, and deletion cleanup.
- Implemented text search, category/campus filtering, sorting, and pagination.
- Implemented Multer upload validation and avatar/product file cleanup (`validate.js` + `deleteUploadedFiles.js`).
- Implemented GDPR export/delete confirmation APIs, confirmation emails, and `GdprRequest` records.
- **Evidence:** [schema.prisma](backend/prisma/schema.prisma), [products.routes.js](backend/src/routes/products.routes.js), [product.service.js](backend/src/services/product.service.js), [gdpr.routes.js](backend/src/routes/gdpr.routes.js), [makefile](makefile)

### Abdelilah Ismaili Alaoui (`abismail`)
- Configured Docker Compose for PostgreSQL, backend, Nginx, monitoring, and optional ELK (`elk` profile).
- Configured Nginx HTTPS and HTTP-to-HTTPS redirect.
- Implemented `GET /api/health` and `GET /api/status` (including PostgreSQL `SELECT 1` ping) + `/status` page polling.
- Configured daily PostgreSQL backups (`backups/backup.sh`) plus `make backup`/`make restore` and [disaster-recovery.md](Docs/disaster-recovery.md).
- Implemented `GET /api/metrics` with Prometheus counters, histogram, business gauges, Grafana provisioning/dashboards, and Alertmanager rules.
- Configured Logstash, Elasticsearch security, ILM retention, and Kibana dashboard import.
- **Evidence:** [docker-compose.yaml](docker-compose.yaml), [nginx.conf](nginx/nginx.conf), [prometheus.yml](monitoring/prometheus/prometheus.yml), [backend-overview.json](monitoring/grafana/dashboards/backend-overview.json), [logstash.conf](monitoring/logstash/pipeline/logstash.conf), [makefile](makefile)

### Mohammed Laidi (`mlaidi`)
- Built the React/Vite frontend and 14 reusable Tailwind UI components (`frontend/src/components/ui/`).
- Implemented Marketplace search/filter/sort/pagination UI, `UserProfile` friendship state & error rollback, and GDPR export/delete confirmation modals.
- Implemented `PresenceHeartbeat` client polling (`POST /api/auth/heartbeat`).
- Implemented English, French, and Arabic i18n resources (394 keys each) + RTL layout switching.
- Implemented upload preview and client-side validation (`utils/upload.js`, `EditProfileModal.jsx`).
- **Evidence:** [frontend/package.json](frontend/package.json), [i18n.js](frontend/src/i18n.js), [frontend/src/translate](frontend/src/translate), [Marketplace/index.jsx](frontend/src/pages/Marketplace/index.jsx), [SettingsModal.jsx](frontend/src/pages/Profile/SettingsModal.jsx)

---

## Modules Not Claimed

The following items are **not** implemented and must never be claimed:
- File upload and management (`IV.1`): missing document types, magic-byte signature validation, and upload progress bars.
- Real-time WebSockets and chat (`IV.1` / `IV.6`): no Socket.IO or chat system.
- Notification system (`IV.1`): no notification model or API.
- OAuth 2.0, PWA, SSR, public API, microservices, AI, blockchain, and gaming modules.

---

## Privacy and Terms

[Privacy Policy](frontend/src/pages/PrivacyPolicy/index.jsx) and [Terms of Service](frontend/src/pages/TermsOfService/index.jsx) are accessible from the application footer and accurately reflect the implemented scope of CampusCart.

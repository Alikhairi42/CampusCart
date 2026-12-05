# CampusCart — Team Responsibilities & 17-Point Defense Roadmap

This file records team responsibilities, currently validated module points (**13 / 14**), and the exact fixes required to reach **17 points** (**14 mandatory + 3 bonus/buffer**).

---

## Team

| Member | 42 login | Role | Responsibilities |
|---|---|---|---|
| Abdelali Khairi | `a-khairi` | Product Owner / Backend | Express structure, authentication, JWT, 2FA, profile API, friends API, presence heartbeat, validation & API docs |
| Salah-Eddine El Himeur | `sel-hime` | Technical Lead / Backend | Prisma/PostgreSQL, products/categories, search/filter/pagination, GDPR, upload backend & cleanup |
| Abdelilah Ismaili Alaoui | `abismail` | Project Manager / DevOps | Docker Compose, Nginx HTTPS, health/status APIs & `/status` page, ELK, Prometheus, Grafana, Alertmanager, backups & Make targets |
| Mohammed Laidi | `mlaidi` | Developer / Frontend | React/Vite UI, 14 reusable UI components, marketplace pages, 2FA/friends/GDPR UI, i18n, RTL & upload UI |

---

## Project Management

- Feature work is divided by backend, frontend, and DevOps ownership.
- GitHub branches, pull requests, and merge commits track all changes.
- Every team member must be able to explain their own code and perform live-coding modifications during evaluation.
- **Subject minimum:** `14 points`. **Target with buffer:** `17 points` (`13 validated now + 4 points from targeted fixes/polish`).

---

## Module Score Roadmap (13 Validated → 17 Target)

| # | Member(s) | Module (Subject Ref) | Type | Pts | Current Status | What Needs to Be Fixed / Completed |
|---:|---|---|---|---:|---|---|
| 1 | Abdelali, Salah, Mohammed | Framework for frontend and backend (`IV.1`) | Major | 2 | ✅ **PASS (2)** | Complete — Express 4 + React 18 / Vite 5 |
| 2 | Abdelali (+ Mohammed) | Standard user management & auth (`IV.3`) | Major | 2 | ✅ **PASS (2)** | Complete — profile, avatar, friends (`checkisfriend`, accept/decline/cancel/remove), presence heartbeat |
| 3 | Salah | Use an ORM (`IV.1`) | Minor | 1 | ✅ **PASS (1)** | Complete — Prisma 7 schema, migrations & models (add demo data to `seed.js` for defense) |
| 4 | Salah + Mohammed | Advanced search (`IV.1`) | Minor | 1 | ✅ **PASS (1)** | Complete — search, campus/category filters, price sort, pagination |
| 5 | Abdelilah | Health/status & automated backups/DR (`IV.7`) | Minor | 1 | ✅ **PASS (1)** | Complete — `/api/health`, `/api/status`, `/status` UI, `db-backup`, `make backup`/`restore` |
| 6 | Abdelilah | Prometheus & Grafana (`IV.7`) | Major | 2 | ✅ **PASS (2)** | Complete — `/api/metrics`, exporters, dashboard, `alerts.yml` (add receiver in `alertmanager.yml` to polish) |
| 7 | Abdelilah | ELK log management (`IV.7`) | Major | 2 | ✅ **PASS (2)** | Complete — Elasticsearch, Logstash, Kibana, xpack security, ILM via `make install` |
| 8 | Team | Additional browsers (`IV.2`) | Minor | 1 | ✅ **PASS (1)** | Chrome, Firefox, Brave tested (re-test 2FA, GDPR, i18n/RTL across browsers after fixes; optionally add Edge) |
| 9 | Abdelali + Mohammed | Complete 2FA (`IV.3`) | Minor | 1 | ✅ **PASS (1)** | Complete — QR setup, enable, 6-digit login challenge, disable & `twoFactorEnabled` in `/api/auth/me` (run `auth.test.js` in Docker) |
| 10 | Salah + Mohammed | GDPR compliance (`IV.8`) | Minor | 1 | ❌ **FIX → +1** | Align `DELETE /api/gdpr` vs `/gdpr/delete`, sync `gdpr.controller.js`/`gdpr.routes.js` with `gdpr.test.js`, configure SMTP |
| 11 | Mohammed | Custom-made design system (`IV.1`) | Minor | 1 | ⚠️ **DOC → +1** | 14 UI components already exist in `frontend/src/components/ui/` — document palette, typography & components in `README.md` |
| 12 | Mohammed | Multiple languages (`IV.2`) | Minor | 1 | ❌ **FIX → +1** | `en.json`/`fr.json`/`ar.json` all have 394 keys; translate `PrivacyPolicy` & `TermsOfService` (remove hardcoded English) |
| 13 | Mohammed | Right-to-left (RTL) support (`IV.2`) | Minor | 1 | ❌ **FIX → +1** | Remove `dir="ltr"` on `PrivacyPolicy` & `TermsOfService` after translating, and verify full RTL mirroring on every page |
| | **Current Validated** | | | **13** | **1 pt below minimum** | |
| | **After Fix #10** | | | **14** | **Minimum reached** | Fix #10 (GDPR) unlocks the mandatory 14 points |
| | **After #11 + #12 + #13** | | | **17** | **14 + 3 Bonus/Buffer** | Safe margin if any single module is contested during evaluation |

---

## Exact Fix Checklist to Reach 17 Points

### Step 1: Reach 14 Points (Mandatory Minimum)

#### Fix A — End-to-End GDPR Account Deletion (`+1 pt` → 14 pts) — Owners: `Salah` + `Mohammed`
- **Problem:**
  1. `apideleteGdprAccount` in [client.js](frontend/src/api/client.js#L141-L145) calls `DELETE /gdpr`, while [gdpr.routes.js](backend/src/routes/gdpr.routes.js#L9) defines `router.delete("/delete", ...)`, causing a `404` when clicking Delete Account in the browser.
  2. [gdpr.controller.js](backend/src/controllers/gdpr.controller.js#L21) hardcodes `baseUrl = "https://localhost:8443"` and lacks the `PUBLIC_BASE_URL`, `EMAIL_DELIVERY_FAILED`, XSS escaping on `confirmDeletePage`, and `gdpr.service.js` transaction/image cleanup expected by [gdpr.test.js](backend/tests/gdpr.test.js).
  3. [email.service.js](backend/src/services/email.service.js#L23-L27) catches SMTP failures and returns `null` silently; `backend/.env` must also have working SMTP credentials (`SMTP_USER`, `SMTP_PASS`) to send real confirmation emails during defense.
- **What to fix:**
  1. Unify the endpoint path across `gdpr.routes.js`, `client.js`, and `gdpr.test.js` (e.g., `DELETE /api/gdpr`).
  2. Update `gdpr.controller.js` and `gdpr.service.js` so `gdpr.test.js` passes 100%, including reading `PUBLIC_BASE_URL` from env, HTML-escaping `token` in `confirmDeletePage`, and returning `503` if confirmation email fails to send.
  3. Set valid SMTP credentials in `backend/.env` and test the full browser flow (`SettingsModal` → Download JSON Export → Request Delete → Click Email Link → Confirm Delete).

---

### Step 2: Reach 17 Points (3-Point Buffer / Bonus)

#### Fix C — Custom-Made Design System (`+1 pt` → 15 pts) — Owner: `Mohammed`
- **Current state:** You already have **14 reusable UI components** in `frontend/src/components/ui/` (`AuthCardLayout`, `Avatar`, `Badge`, `Button`, `Card`, `Checkbox`, `EmptyState`, `FilterPill`, `FormError`, `FormField`, `Modal`, `Pagination`, `Select`, `Textarea`), Tailwind `@theme` typography (`Inter`) in `frontend/src/App.css`, and Lucide React icons.
- **What to do:**
  1. Define explicit design tokens (primary/secondary/semantic color variables and typography scale) in `frontend/src/App.css` (`@theme`) and ensure all pages use the `components/ui` primitives consistently.
  2. Add a **Design System** subsection to `README.md` documenting the color palette, typography, icon set, and list of 14 reusable components with justification.

#### Fix D — Complete Multiple Languages (`+1 pt` → 16 pts) — Owner: `Mohammed`
- **Current state:** `en.json`, `fr.json`, and `ar.json` all contain **394 matching translation keys** (`0` missing keys) with a working language switcher in `Header.jsx`.
- **What to fix:**
  1. Move all text in [PrivacyPolicy/index.jsx](frontend/src/pages/PrivacyPolicy/index.jsx) and [TermsOfService/index.jsx](frontend/src/pages/TermsOfService/index.jsx) into `en.json`, `fr.json`, and `ar.json` and render them with `useTranslation()` (`t(...)`).
  2. Audit remaining pages (`Status`, `Marketplace`, `Profile`, `UserProfile`, `ProductModal`, `SignIn`, `SignUp`) to confirm zero hardcoded user-facing strings remain (including fallback error strings).

#### Fix E — Complete RTL Support (`+1 pt` → 17 pts) — Owner: `Mohammed`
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
- **`Team` — Security Hardening:** Review critical items in [readme_attack.md](readme_attack.md) (especially reflected XSS in `gdpr.controller.js`, cookie `SameSite` flags, rate limiting on auth/2FA, and removing `phone` from public unauthenticated `GET /api/users/:id`).
- **`Team` — Re-test Matrix:** Run `npm test` in `backend/`, `npm run build` in `frontend/`, and re-verify Chrome + Firefox + Edge/Brave across all fixed flows (2FA, Friends, GDPR, EN/FR/AR + RTL).

---

## Individual Contributions & Evidence

### Abdelali Khairi (`a-khairi`)
- Implemented Express routing/controller/service structure for authentication.
- Implemented registration, login, HttpOnly JWT cookies, bcrypt password hashing, and logout.
- Implemented TOTP 2FA secret generation, QR code, enable, login verification (`2fa_token` challenge cookie), and 2FA disable.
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
- Implemented Marketplace search/filter/sort/pagination UI, `UserProfile` friendship state & error rollback, 2FA QR setup & login challenge UI, and GDPR export/delete confirmation modals.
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

# CampusCart — Team README (scope, ownership, API, DB)

> Student marketplace. **20 module points** planned (14 required, bonus capped at 5 → 19 counted).
> Subject reference: *ft_transcendence v21.2*. Page numbers below are the subject's own page numbers.

---

## 1. Who does what

| Member | Role | Modules (subject ref) | Points |
|---|---|---|---|
| **Abdelali** | PO | Framework FE+BE (IV.1, p.12; backend Express chosen by Abdelali + Salah, frontend React chosen by Simo) · Standard user management (IV.3, p.14) · 2FA (IV.3, p.14) | 2 + 2 + 1 = **5** |
| **Yassine** | Dev | Real-time WebSockets (IV.1, p.12) · User interaction: chat, profile, friends (IV.1, p.12) | 2 + 2 = **4** |
| **Salah** | Tech Lead | ORM (IV.1, p.12) · Notification system (IV.1, p.12) · GDPR (IV.8, p.19) · Health check & status page (IV.7, p.19) · backend of File upload (shared with Simo) | 1 + 1 + 1 + 1 = **4** |
| **Abdelilah** | PM | ELK log management (IV.7, p.18–19) · Prometheus + Grafana (IV.7, p.19) | 2 + 2 = **4** |
| **Simo** | Dev (frontend only) | File upload, UI side (IV.1, p.13; backend by Salah) · Multiple languages (IV.2, p.13) · RTL support (IV.2, p.13) | 1 + 1 + 1 = **3** |
| | | **Total** | **20** |


Mandatory part (everyone, subject III.2–III.3, p.8–9): Docker single command, HTTPS, Chrome with clean console, Privacy Policy + Terms of Service pages, `.env` + `.env.example`, validation on both ends, hashed passwords, multi-user support.

### Split of overlapping modules (the evaluator will ask)
- **User management (Abdelali)** = account, login security, profile edit, avatar, friends list API and the profile page. The subject puts "friends + online status" in this module (p.14).
- **User interaction (Yassine)** = chat (send/receive, history) and presence. The subject asks for basic chat + profile + friends (p.12); the profile and friends backend are shared with Abdelali: same endpoints, Abdelali owns the code, Yassine owns the chat and the online status.

### Rule: Simo is frontend only
Simo writes **no backend code**. Every backend need of his pages (upload, buy/payment, products, ...) is built by **Salah**, who agrees the endpoint contract with Simo first (path, request, response, error codes) and pairs with him once so Simo can explain the full flow during evaluation (for upload: client validation → request → server validation → storage → URL back to the UI).

### Detailed tasks

**Abdelali**
- Backend structure on Express (framework chosen together with Salah): routes → controllers → services, error handler, env validation, validation middleware, `auth` middleware.
- Auth: register, login, me, logout, bcrypt + JWT.
- 2FA (TOTP, `otplib`): generate QR, verify code, login with `tempToken`, disable. Edge cases: wrong code, expired code, ±1 time-step window, rate limit.
- Users and friends API: profile, update profile, avatar (uses Simo's upload), friends list, add/accept/remove.
- Pages: Login, Register, TwoFactorSetup, TwoFactorAuth, Profile (own), UserProfile (public), friends list.

**Yassine**
- Socket.IO server: JWT check in `io.use()`, rooms `user:<id>` and `conv:<id>`, presence (`is_online`).
- Chat: conversations endpoints, send/receive messages in real time, persistence, history.
- Gives Salah a helper `emitToUser(userId, event, payload)` so notifications can be pushed in real time.
- Page: Chat (conversation list + window).

**Salah**
- `schema.prisma` + migrations + seed (the schema is frozen after Week 1).
- Products and categories API, search/filter/pagination, simple buy (atomic `UPDATE ... WHERE status='ACTIVE'` inside `prisma.$transaction`, `409` if already sold).
- Notifications: table, `notify()` service called on message / friend request / friend accept / order, REST list + read, push through Yassine's helper.
- GDPR: export, delete (anonymize), consent. Decide about confirmation emails (the subject lists them, p.19).
- Health & status: `/api/health`, `/api/status`, public `/status` page, **automated backups + tested restore** (required by the module, p.19).
- **Upload backend** (for Simo's UI): `POST /uploads/image`, `DELETE /uploads/:id`, multer, size + type + magic-byte validation, random filenames, Docker volume + nginx serving, owner-only delete, link with `product_images` and avatar.
- **Buy / payment backend** (for Simo's Checkout): `POST /products/:id/buy` (atomic, `409` if already sold).
- Pages: GdprData, Status, notification bell/dropdown (with Simo's layout).

**Abdelilah**
- Docker Compose single command, nginx HTTPS + WebSocket upgrade, Makefile, `.env.example`, CI (lint, tests, build, smoke test).
- `/metrics` in the backend, Prometheus config, exporters, custom Grafana dashboards, **alerting rules**, secured Grafana.
- ELK: JSON logs from the backend, Logstash pipeline, Elasticsearch, Kibana dashboards, **retention (ILM, 7 days)**, secured access. Archiving is a documented decision not to implement.
- Legal: Privacy Policy and Terms of Service pages (real content, linked in the footer).
- Project management: board, meetings, README assembly, git history audit.
- Helps Salah/Yassine on backend tasks during the ELK-heavy weeks if he has time.

**Simo** (frontend only, no backend code)
- Vite + React (Simo's choice) + Tailwind scaffold, router, layout (Navbar, Footer), shared UI components. He owns the frontend framework part of the Framework module.
- Pages: Home, Browse (search + filters), ProductDetail (Message + Buy), Sell, Checkout (single confirm button).
- File upload (UI only): drag & drop, preview, progress bar, client-side validation (type, size), delete button. Calls Salah's endpoints.
- i18n (EN / FR / AR), language switcher, RTL with logical CSS properties and complete layout mirroring.
- Responsive and accessibility pass.

---

## 2. What we removed or simplified (and why)

| Removed / simplified | Why |
|---|---|
| AI recommendations | Module dropped |
| Google OAuth 2.0 | Module dropped |
| Reviews / ratings (table, API, UI) | Not part of any chosen module |
| Fake card payment (card form, Luhn, `fake_card_last4`, `DELIVERED` state machine) | Payment is not a module. A single "Confirm purchase" keeps only the race-condition demo |
| Typing indicators, read receipts, unread counters | They belong to "Advanced chat", which we do not claim |
| Orders page, Checkout page, Notifications page | Orders → tab in Profile · Checkout → confirm step in ProductDetail · Notifications → bell dropdown only |
| Prisma Studio container | No module needs it |
| `GET /users?search=`, `/auth/refresh`, `/auth/password` | Not needed (friends added from a profile page) |
| SonarCloud | Optional, not in the subject |

**What must NOT be removed** (these are inside the modules we claim):
notifications for creation / update / deletion actions (p.12) · friends add/remove + list (p.12, p.14) · online status (p.14) · avatar with default avatar (p.14) · upload validation, preview, progress and delete (p.13) · retention policy + secured access for ELK (p.18–19) · alerting rules + custom dashboards for Grafana (p.19) · backups + disaster recovery for the status module (p.19) · full layout mirroring for RTL (p.13).

---

## 3. API design (simplified)

Base URL


### Auth & 2FA — Abdelali
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /auth/register | ✗ | Create account (+ GDPR consent) |
| POST | /auth/login | ✗ | JWT, or `{ requires2fa: true, tempToken }` if 2FA is on |
| GET | /auth/me | ✓ | Current user |
| POST | /auth/logout | ✓ | Client-side discard |
| GET | /auth/2fa/generate | ✓ | New TOTP secret + QR code |
| POST | /auth/2fa/verify | ✓ / tempToken | Check 6-digit code (enables 2FA or completes login) |
| POST | /auth/2fa/disable | ✓ | Password + code required |

### Users & friends — Abdelali
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /users/:id | ✓ | Public profile |
| PUT | /users/me | ✓ | Update profile |
| POST | /users/me/avatar | ✓ | Upload avatar |
| GET | /friends | ✓ | Friends + online status |
| POST | /friends/requests | ✓ | `{ userId }` |
| PUT | /friends/requests/:id | ✓ | `{ action: accept \| decline }` |
| DELETE | /friends/:id | ✓ | Unfriend |

### Categories, products, buy — Salah
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /categories | ✗ | List |
| GET | /products | ✗ | `?q=&category=&type=&minPrice=&maxPrice=&sort=&page=&limit=` |
| GET | /products/:id | ✗ | Detail |
| POST | /products | ✓ | Create listing |
| PUT | /products/:id | ✓ | Edit (seller only) |
| DELETE | /products/:id | ✓ | Archive (seller only) |
| GET | /users/me/products | ✓ | My listings |
| POST | /products/:id/buy | ✓ | Atomic buy. `409 ALREADY_SOLD`, `400 SELF_PURCHASE` |
| GET | /users/me/orders | ✓ | My purchases and sales (Profile tab) |

### Chat — Yassine
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /conversations | ✓ | Inbox |
| POST | /conversations | ✓ | `{ productId?, participantId }` get-or-create |
| GET | /conversations/:id/messages | ✓ | History (403 if not a participant) |

Socket.IO (JWT in handshake `auth.token`):

| Client → server | Server → client |
|---|---|
| `chat:join { conversationId }` | `chat:message { id, conversationId, senderId, content, createdAt }` |
| `chat:send { conversationId, content, tempId }` | `presence:update { userId, isOnline }` |
| | `notification:new { id, type, title, body, entityType, entityId }` |

On every reconnect the client refetches inbox and notifications (REST is the source of truth).

### Notifications — Salah
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /notifications | ✓ | `?unreadOnly=&limit=&page=` |
| PUT | /notifications/:id/read | ✓ | Mark one read |
| PUT | /notifications/read-all | ✓ | Mark all read |
| DELETE | /notifications/:id | ✓ | Dismiss |

Triggered by: new message (only if the recipient is not in that conversation), friend request, friend accept, product bought, listing created / updated / deleted by a friend or in the seller's own history.

### Uploads — Salah (backend) / Simo (UI)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /uploads/image | ✓ | Multipart, max 5 MB, jpg/png/webp, magic-byte check, random filename |
| DELETE | /uploads/:id | ✓ | Owner only |

### GDPR — Salah
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /gdpr/export | ✓ | JSON with all my data |
| POST | /gdpr/delete | ✓ | `{ password }` → anonymize |
| POST | /gdpr/consent | ✓ | Store consent timestamp |

### Health & metrics — Salah (status) / Abdelilah (metrics)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /api/health | ✗ | Liveness (Docker healthcheck, CI) |
| GET | /api/status | ✗ | Backend + DB + WebSocket + version. **503 when degraded** |
| GET | /metrics | internal | Prometheus metrics, **not exposed through nginx** |

---

## 4. Database — what Salah must remove (short)

**Delete these tables**
- `reviews`
- `recommendation_events`
- `gdpr_requests`
- `conversation_participants` → put `user1_id` and `user2_id` directly in `conversations` (+ `UNIQUE (user1_id, user2_id, product_id)`)

**Delete these columns**
- `users`: `oauth_provider`, `oauth_provider_id`, `phone`, `campus`
- `products`: `tags`, `views_count`, `condition`, `location`
- `transactions`: `payment_method`, `fake_card_last4`, `paid_at`, `status` (keep `id, product_id, buyer_id, seller_id, amount, created_at`)
- `messages`: `read_at`
- `conversation_participants.last_read_at` (table removed)

**Shrink these enums**
- `ProductStatus` → `ACTIVE | SOLD | ARCHIVED`
- `FriendshipStatus` → `PENDING | ACCEPTED`
- `NotificationType` → `MESSAGE | FRIEND_REQUEST | FRIEND_ACCEPT | ORDER | SYSTEM`
- `TransactionStatus` → removed

**Keep (needed by the modules)**
- `users`: `email`, `password_hash` (NOT NULL), `username`, names, `avatar_url`, `bio`, `preferred_language`, `is_2fa_enabled`, `two_factor_secret`, `is_online`, `last_seen_at`, `gdpr_consent_at`, `is_deleted`
- `categories`, `products` (+ `type ITEM | SERVICE`), `product_images`, `friendships`, `conversations`, `messages`, `notifications`, `transactions`

Final tables: `users`, `categories`, `products`, `product_images`, `friendships`, `conversations`, `messages`, `notifications`, `transactions`.

---

## 5. Notes for the evaluation
- Total **20**, counted **19 max**. One Minor can fail without hurting the final score.
- Every member must be able to explain and demo their modules, and to make a small change live (subject VIII, p.31).
- Each claimed module is demonstrated during evaluation; incomplete = 0 points (subject IV, p.11).
- The race-condition demo: two browsers click Buy on the same item → exactly one succeeds, the other gets `409`.

---

## 6. Points per member

### Abdelali — 5 points
| Module | Type | Points |
|---|---|---|
| Use a framework for frontend and backend (Express: Abdelali + Salah, React: Simo) | Major | 2 |
| Standard user management and authentication | Major | 2 |
| Two-Factor Authentication (2FA) | Minor | 1 |
| **Total** | | **5** |

### Yassine — 4 points
| Module | Type | Points |
|---|---|---|
| Real-time features with WebSockets | Major | 2 |
| User interaction (chat, profile, friends) | Major | 2 |
| **Total** | | **4** |

### Salah — 4 points
| Module | Type | Points |
|---|---|---|
| Use an ORM for the database | Minor | 1 |
| Notification system | Minor | 1 |
| GDPR compliance features | Minor | 1 |
| Health check and status page (with backups and recovery) | Minor | 1 |
| **Total** | | **4** |

### Abdelilah — 4 points
| Module | Type | Points |
|---|---|---|
| Log management with ELK | Major | 2 |
| Monitoring with Prometheus and Grafana | Major | 2 |
| **Total** | | **4** |

### Simo — 3 points
| Module | Type | Points |
|---|---|---|
| File upload and management (UI; backend by Salah) | Minor | 1 |
| Support for multiple languages (3) | Minor | 1 |
| Right-to-left (RTL) support | Minor | 1 |
| **Total** | | **3** |

### Team total
| Member | Points |
|---|---|
| Abdelali | 5 |
| Yassine | 4 |
| Salah | 4 |
| Abdelilah | 4 |
| Simo | 3 |
| **Total** | **20** |

Required: 14. Bonus is capped at 5, so at most **19** points are counted at evaluation.
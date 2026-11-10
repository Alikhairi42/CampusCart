# ft_transcendence — Student Marketplace
## 📖 The Project Bible (4-Week Plan)

> **Team**: Abdelali (PO) · Salah (Tech Lead) · Abdelilah (PM) · Yassine (Dev) · Simo (Dev)
> **Duration**: 4 weeks · **Stack**: React + Vite · Express · PostgreSQL · Socket.IO · Docker
> **Goal**: A working, deployed, containerized student marketplace worth **16 module points** (minimum required: 14).
> **Golden rule**: *MVP working by end of Week 2. Modules polished in Weeks 3–4. Everyone must be able to explain 100% of the code they wrote.*

---

## 0. Project Naming — Pick One

| # | Name | Why it works |
|---|------|--------------|
| 1 | **CampusCart** ⭐ | Short, memorable, clearly a marketplace for campuses. Good domain feel. |
| 2 | **StudentSwap** | Emphasizes the C2C exchange aspect (items + services). |
| 3 | **UniBazaar** | "University bazaar" — conveys variety (electronics, clothes, books, services). |
| 4 | **TrocÉtudiant** | French/Moroccan-friendly name — nice tie-in with your multi-language (i18n) module. |
| 5 | **Medina Campus** | Local flavor (Rabat/Morocco), memorable, unique. |

**Recommendation**: *CampusCart* (or *TrocÉtudiant* if you want the name to showcase the i18n module during evaluation). Decide in the Week 1 kickoff meeting — the name affects the logo, i18n strings, and README only, so don't spend more than 10 minutes on it.

---

# 1. Project Architecture

## 1.1 High-Level System Architecture

```
                          ┌─────────────────────────────────────────────────────┐
                          │                  DOCKER HOST (one command)          │
                          │                                                     │
   User Browser           │  ┌─────────────┐   HTTPS    ┌──────────────────┐    │
  (Chrome, responsive)    │  │   nginx     │◄──────────►│     frontend     │    │
        │                 │  │  (reverse   │  static    │  React + Vite    │    │
        │ HTTPS           │  │   proxy +   │  files     │  (built assets)  │    │
        │ (wss:// for     │  │  TLS term.) │            └──────────────────┘    │
        │  websockets)    │  └──────┬──────┘                                     │
        ▼                 │         │ /api/*  → proxy                            │
  ┌───────────┐           │         │ /*      → static frontend                  │
  │  Client   │           │         ▼                                            │
  │  (React   │           │  ┌──────────────────────────────────────────┐        │
  │   SPA)    │           │  │              backend (Express)           │        │
  └───────────┘           │  │  ┌────────────┐  ┌────────────────────┐  │        │
                          │  │  │ REST API   │  │ Socket.IO server   │  │        │
                          │  │  │ (routes,   │  │ (chat, notifs,     │  │        │
                          │  │  │controllers,│  │  presence)         │  │        │
                          │  │  │ middleware)│  └─────────┬──────────┘  │        │
                          │  │  └──────┬─────┘            │             │        │
                          │  │         │   Prisma ORM     │             │        │
                          │  │         ▼                  ▼             │        │
                          │  │  ┌──────────────────────────────────┐    │        │
                          │  │  │   services/ (auth, products,     │    │        │
                          │  │  │   chat, recommend, upload, ...)  │    │        │
                          │  │  └──────────────┬───────────────────┘    │        │
                          │  └─────────────────┼────────────────────────┘        │
                          │                    │ TCP 5432                        │
                          │                    ▼                                 │
                          │  ┌──────────────────────────┐  ┌──────────────────┐  │
                          │  │  db (PostgreSQL 16)      │  │  uploads volume  │  │
                          │  │  named volume for data   │  │  (product imgs,  │  │
                          │  │                          │  │   avatars)       │  │
                          │  └──────────────────────────┘  └──────────────────┘  │
                          └─────────────────────────────────────────────────────┘
```

**Containers (docker-compose):**

| Service | Image / Build | Port (internal) | Responsibility |
|---|---|---|---|
| `nginx` | nginx:alpine + our conf | 443 (mapped to host 8443 or 443) | TLS termination (self-signed cert OK for eval), reverse proxy: `/api` + `/socket.io` → backend, everything else → frontend static files |
| `frontend` | multi-stage: `node:20` build → `nginx:alpine` serve (or served directly by the main nginx) | 80 | Serves the built React SPA |
| `backend` | `node:20-alpine` | 3000 | Express REST API + Socket.IO |
| `db` | `postgres:16-alpine` | 5432 | PostgreSQL with a named volume |

> **Simplification allowed**: you can merge `frontend` into the `nginx` container (copy built assets into nginx html dir in a multi-stage build). 3 containers is fine: `nginx`, `backend`, `db`. Fewer moving parts = fewer demo-day failures.

**Single-command deployment**: `docker compose up --build` must bring up everything, run Prisma migrations, and seed demo data. One command. Test it from a clean machine state every Friday.

## 1.2 Folder Structure

```
ft_transcendence/
├── docker-compose.yml
├── Makefile                      # make up / make down / make logs / make seed
├── README.md
├── .env.example                  # committed template (NEVER commit .env)
├── .gitignore
│
├── nginx/
│   ├── nginx.conf
│   └── certs/                    # self-signed cert + key generation script
│       └── generate-certs.sh
│
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── prisma/
│   │   ├── schema.prisma         # ← single source of truth for DB (Salah)
│   │   ├── migrations/
│   │   └── seed.js               # demo users, categories, products
│   ├── src/
│   │   ├── server.js             # entry: express app + http server + socket.io
│   │   ├── app.js                # express app config (cors, helmet, json, routes)
│   │   ├── config/
│   │   │   ├── env.js            # validated env vars (zod or manual)
│   │   │   └── prisma.js         # PrismaClient singleton
│   │   ├── middleware/
│   │   │   ├── auth.js           # JWT verification, requireAuth
│   │   │   ├── validate.js       # zod schema validation middleware
│   │   │   ├── errorHandler.js   # central error → JSON
│   │   │   └── rateLimiter.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── users.routes.js
│   │   │   ├── products.routes.js
│   │   │   ├── services.routes.js    # services are products with type=SERVICE
│   │   │   ├── categories.routes.js
│   │   │   ├── chat.routes.js        # conversations REST endpoints
│   │   │   ├── notifications.routes.js
│   │   │   ├── friends.routes.js
│   │   │   ├── transactions.routes.js
│   │   │   ├── reviews.routes.js
│   │   │   ├── upload.routes.js
│   │   │   ├── gdpr.routes.js        # export + delete my data
│   │   │   └── health.routes.js      # /api/health + /api/status
│   │   ├── controllers/          # thin: parse req → call service → respond
│   │   ├── services/             # business logic lives here
│   │   │   ├── auth.service.js
│   │   │   ├── user.service.js
│   │   │   ├── product.service.js
│   │   │   ├── chat.service.js
│   │   │   ├── notification.service.js
│   │   │   ├── recommendation.service.js   # ← AI module (Abdelali)
│   │   │   ├── transaction.service.js
│   │   │   ├── review.service.js
│   │   │   ├── upload.service.js
│   │   │   └── gdpr.service.js
│   │   ├── sockets/
│   │   │   ├── index.js          # socket.io init + auth handshake middleware
│   │   │   ├── chat.socket.js
│   │   │   ├── notification.socket.js
│   │   │   └── presence.socket.js    # online/offline status
│   │   └── utils/
│   │       ├── jwt.js
│   │       ├── password.js       # bcrypt/argon2 hashing
│   │       └── logger.js
│   └── uploads/                  # dev-only; in Docker this is a volume
│
└── frontend/
    ├── Dockerfile                # multi-stage: build → nginx serve
    ├── package.json
    ├── vite.config.js            # dev proxy: /api & /socket.io → backend
    ├── index.html
    ├── public/
    │   └── locales/              # en.json, fr.json, ar.json (Simo)
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── i18n.js               # i18next config
        ├── api/
        │   └── client.js         # axios/fetch wrapper, attaches JWT
        ├── context/
        │   ├── AuthContext.jsx
        │   ├── SocketContext.jsx
        │   └── NotificationContext.jsx
        ├── hooks/
        │   ├── useAuth.js
        │   ├── useSocket.js
        │   └── useDebounce.js
        ├── components/
        │   ├── layout/           # Navbar, Footer, Sidebar, LanguageSwitcher
        │   ├── ui/               # Button, Input, Modal, Card, Badge, Toast
        │   ├── products/         # ProductCard, ProductForm, Filters, ImageUploader
        │   ├── chat/             # ConversationList, MessageBubble, ChatWindow
        │   └── notifications/    # NotificationBell, NotificationList
        ├── pages/
        │   ├── Home.jsx          # feed + "Recommended for you"
        │   ├── Login.jsx / Register.jsx
        │   ├── Browse.jsx        # products + services with filters
        │   ├── ProductDetail.jsx
        │   ├── Sell.jsx          # create/edit listing form
        │   ├── Profile.jsx       # my listings, my reviews, settings
        │   ├── UserProfile.jsx   # public profile + add friend + message
        │   ├── Chat.jsx
        │   ├── Checkout.jsx      # simulated payment
        │   ├── Orders.jsx
        │   ├── Notifications.jsx
        │   ├── PrivacyPolicy.jsx # REAL content (Abdelilah)
        │   ├── TermsOfService.jsx# REAL content (Abdelilah)
        │   ├── GdprData.jsx      # export/delete account (Abdelilah)
        │   └── Status.jsx        # health/status page (Abdelilah)
        ├── routes/
        │   └── ProtectedRoute.jsx
        └── styles/               # global css / tailwind config
```

## 1.3 Tech Stack Justification (for the README + defense)

| Choice | Justification |
|---|---|
| **React + Vite** | Mandatory per subject's spirit (framework frontend). Vite = fast HMR, trivial Docker build, huge ecosystem (react-router, i18next, socket.io-client). Component model fits a marketplace UI (cards, lists, modals). |
| **Express.js** | Minimal, unopinionated Node framework; easy to layer middleware (auth, validation, errors). Same language (JS) front and back = lower learning curve for the team, shared validation schemas possible. |
| **PostgreSQL** | Robust relational DB — the data model (users, products, orders, messages) is strongly relational with FK constraints and transactions (money simulation!). JSONB columns give flexibility for product attributes. |
| **Prisma ORM** | Satisfies the ORM module (1pt). Type-safe queries, migrations as code (`prisma migrate`), auto-generated schema documentation — perfect for the "clear database schema" requirement and for beginners to learn SQL concepts safely. |
| **Socket.IO** | WebSocket module (2pts). Chosen over raw `ws` because it gives free reconnection, fallbacks, rooms (per-conversation channels), and an auth handshake — we'd rebuild all of that with raw ws. It is still a genuine WebSocket implementation (be ready to explain the handshake + upgrade). |
| **Docker Compose** | Mandatory single-command deployment. 4 services, named volume for DB persistence, healthchecks so backend waits for postgres. |
| **JWT (access) + bcrypt/argon2** | Stateless auth works well with the SPA + Socket.IO handshake (token sent on connect). Passwords hashed with per-user salt (bcrypt does this automatically). |
| **nginx** | Terminates HTTPS (mandatory), proxies REST and WebSocket upgrades, serves frontend static files. One entry point = clean `wss://` + `https://` story. |
| **zod** | One validation library used in both backend middleware and (optionally) shared schemas — satisfies "frontend AND backend validation" cheaply. |

---

# 2. Database Schema (PostgreSQL via Prisma)

## 2.1 ERD (textual)

```
 ┌──────────┐ N     N ┌──────────────┐
 │  users   │─────────│ friendships  │  (self-referential, stored once)
 └────┬─────┘         └──────────────┘
      │ 1
      │        ┌───────────────┐        ┌────────────┐
      ├───────►│   products    │ N────1 │ categories │
      │  (seller_id)  │        └───┬────┘ └────────────┘
      │        └───┬───┬───────────┘
      │            │1  │1
      │  N         │   │        N
 ┌────▼────────┐   │   │   ┌────────────┐
 │product_images│  │   │   │  reviews   │ (buyer reviews seller/product)
 └─────────────┘   │   │   └────────────┘
                   │   │
      ┌────────────┘   └──────────────┐
      │1                              │1
 ┌────▼─────────┐ N          N ┌──────▼───────┐
 │ conversations│──────────────│   messages   │
 └────┬─────────┘ (participants)└──────────────┘
      │
 ┌────▼────────────┐        ┌───────────────┐       ┌──────────────────────┐
 │ conversation_   │        │ transactions  │ N───1 │ products (bought)    │
 │ participants    │        │ (simulated)   │       └──────────────────────┘
 └─────────────────┘        └───────────────┘
 ┌───────────────┐
 │ notifications │  (user_id → users, polymorphic "type + entity_id")
 └───────────────┘
 ┌──────────────────┐
 │ recommendation_  │  (event tracking feed for the AI module)
 │ events           │
 └──────────────────┘
```

## 2.2 Table Definitions

Enums: `ProductType = ITEM | SERVICE`, `ProductStatus = ACTIVE | SOLD | RESERVED | ARCHIVED`, `TransactionStatus = PENDING | PAID | CANCELLED | DELIVERED`, `NotificationType = MESSAGE | ORDER | FRIEND_REQUEST | FRIEND_ACCEPT | REVIEW | SYSTEM`, `FriendshipStatus = PENDING | ACCEPTED | BLOCKED`.

### users
| Column | Type | Notes |
|---|---|---|
| id | UUID (PK, default gen_random_uuid()) | |
| email | VARCHAR(255) UNIQUE NOT NULL | citext or stored lowercase |
| password_hash | VARCHAR(255) NULL | NULL for pure-OAuth accounts |
| username | VARCHAR(30) UNIQUE NOT NULL | |
| first_name, last_name | VARCHAR(50) NOT NULL | |
| avatar_url | VARCHAR(500) NULL | |
| bio | TEXT NULL | |
| phone | VARCHAR(20) NULL | |
| campus | VARCHAR(100) NULL | e.g. "Rabat", "Salé" |
| preferred_language | VARCHAR(5) DEFAULT 'en' | en / fr / ar |
| oauth_provider | VARCHAR(20) NULL | 'google' / 'github' |
| oauth_provider_id | VARCHAR(255) NULL | UNIQUE together with provider |
| is_online | BOOLEAN DEFAULT false | presence (also tracked in Redis-free memory map) |
| last_seen_at | TIMESTAMPTZ | |
| gdpr_consent_at | TIMESTAMPTZ NULL | when they accepted privacy policy |
| is_deleted | BOOLEAN DEFAULT false | soft-delete for GDPR |
| created_at / updated_at | TIMESTAMPTZ | |

Constraints: `UNIQUE (oauth_provider, oauth_provider_id)`; CHECK email ~ basic pattern enforced at app level.

### categories
| Column | Type | Notes |
|---|---|---|
| id | SERIAL PK | |
| name | VARCHAR(50) UNIQUE NOT NULL | electronics, clothes, books, services, other |
| slug | VARCHAR(50) UNIQUE NOT NULL | |
| icon | VARCHAR(50) NULL | emoji or icon name |

### products (items AND services in one table — simpler!)
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| seller_id | UUID FK → users.id ON DELETE CASCADE | |
| category_id | INT FK → categories.id | |
| type | ProductType NOT NULL | ITEM or SERVICE |
| title | VARCHAR(120) NOT NULL | |
| description | TEXT NOT NULL | |
| price | NUMERIC(10,2) NOT NULL CHECK (price >= 0) | MAD (dirhams) |
| condition | VARCHAR(20) NULL | new/like-new/good/fair (NULL for services) |
| status | ProductStatus DEFAULT 'ACTIVE' | |
| location | VARCHAR(100) NULL | campus/neighborhood |
| views_count | INT DEFAULT 0 | ← feed for recommendations |
| tags | TEXT[] DEFAULT '{}' | e.g. {maths, physics} for tutoring — feeds recommender |
| created_at / updated_at | TIMESTAMPTZ | |

Indexes: `(seller_id)`, `(category_id)`, `(status)`, `(type)`, GIN on `tags`, and a `tsvector` generated column for search (bonus, optional).

### product_images
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| product_id | UUID FK → products.id ON DELETE CASCADE | |
| url | VARCHAR(500) NOT NULL | path under /uploads |
| is_primary | BOOLEAN DEFAULT false | |
| created_at | TIMESTAMPTZ | |

### friendships
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| requester_id | UUID FK → users.id ON DELETE CASCADE | |
| addressee_id | UUID FK → users.id ON DELETE CASCADE | |
| status | FriendshipStatus DEFAULT 'PENDING' | |
| created_at / updated_at | TIMESTAMPTZ | |

Constraints: `UNIQUE (requester_id, addressee_id)`, `CHECK (requester_id <> addressee_id)`. App rule: always store with `LEAST/GREATEST` normalization OR check both directions on insert (pick one, document it — recommend checking both directions in the service layer).

### conversations
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| product_id | UUID FK → products.id ON DELETE SET NULL | context of the chat (nullable) |
| created_at / updated_at | TIMESTAMPTZ | updated_at = last activity, for sorting inbox |

### conversation_participants
| Column | Type | Notes |
|---|---|---|
| conversation_id | UUID FK → conversations.id ON DELETE CASCADE | |
| user_id | UUID FK → users.id ON DELETE CASCADE | |
| last_read_at | TIMESTAMPTZ NULL | unread badge counting |
| PK (conversation_id, user_id) | | |

Rule: exactly 2 participants per conversation (CHECK count at app level; `UNIQUE (conversation_id, user_id)` handles dupes).

### messages
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| conversation_id | UUID FK → conversations.id ON DELETE CASCADE | |
| sender_id | UUID FK → users.id ON DELETE CASCADE | |
| content | TEXT NOT NULL CHECK (length(content) <= 2000) | |
| created_at | TIMESTAMPTZ | |
| read_at | TIMESTAMPTZ NULL | |

Index: `(conversation_id, created_at)`.

### notifications
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → users.id ON DELETE CASCADE | recipient |
| type | NotificationType NOT NULL | |
| title | VARCHAR(120) NOT NULL | |
| body | TEXT NULL | |
| entity_type | VARCHAR(30) NULL | 'product', 'conversation', 'transaction'... |
| entity_id | UUID NULL | deep-link target (no FK — polymorphic) |
| is_read | BOOLEAN DEFAULT false | |
| created_at | TIMESTAMPTZ | |

Index: `(user_id, is_read, created_at DESC)`.

### transactions (simulated payment)
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| product_id | UUID FK → products.id | |
| buyer_id | UUID FK → users.id | |
| seller_id | UUID FK → users.id | |
| amount | NUMERIC(10,2) NOT NULL | |
| status | TransactionStatus DEFAULT 'PENDING' | |
| payment_method | VARCHAR(30) NULL | 'demo-card', 'demo-wallet' |
| fake_card_last4 | VARCHAR(4) NULL | obviously fake, e.g. 4242 |
| paid_at | TIMESTAMPTZ NULL | |
| created_at / updated_at | TIMESTAMPTZ | |

Constraints: `CHECK (buyer_id <> seller_id)`. **Race-condition protection (mandatory requirement!)**: buying uses a serializable transaction: `UPDATE products SET status='SOLD' WHERE id=? AND status='ACTIVE'` — if 0 rows updated, someone else bought it → return 409 Conflict. This is *the* demo for "multi-user support, no race conditions."

### reviews
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| transaction_id | UUID FK → transactions.id UNIQUE | one review per transaction |
| reviewer_id | UUID FK → users.id | |
| reviewee_id | UUID FK → users.id | |
| rating | SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5) | |
| comment | TEXT NULL | |
| created_at | TIMESTAMPTZ | |

Constraint: only the buyer of a PAID/DELIVERED transaction may review (enforced in service).

### recommendation_events (AI module fuel)
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| user_id | UUID FK → users.id ON DELETE CASCADE | |
| product_id | UUID FK → products.id ON DELETE CASCADE | |
| event_type | VARCHAR(20) NOT NULL | 'view', 'like', 'chat_start', 'purchase', 'search' |
| weight | FLOAT DEFAULT 1 | view=1, chat=3, purchase=5 |
| created_at | TIMESTAMPTZ | |

### gdpr_requests (audit trail — nice touch for the GDPR module)
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | user_id FK, request_type ('export'|'delete'), status, created_at, completed_at |

## 2.3 Key Relations Summary

- users 1—N products (seller) · users 1—N product_images (through products)
- users N—N users (friendships, self-referential through table)
- users N—N conversations (through conversation_participants)
- conversations 1—N messages · users 1—N messages (sender)
- users 1—N notifications · users 1—N transactions (as buyer AND as seller — two FKs)
- transactions 1—1 reviews
- users 1—N recommendation_events N—1 products

**Owner**: Salah designs `schema.prisma` in Week 1 (days 2–4), reviews with Abdelali (who has DB experience), then it is FROZEN except additive changes approved by Salah. Schema churn is the #1 killer of parallel team work.

---

# 3. API Design

Base URL: `https://<host>/api` — all responses JSON: `{ "success": true, "data": ... }` or `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }`. Auth = `Authorization: Bearer <JWT>`.

## 3.1 REST Endpoints

### Auth (Abdelali + Salah for OAuth)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /auth/register | ✗ | Create account (email, password, username, names) |
| POST | /auth/login | ✗ | Email + password → JWT |
| POST | /auth/logout | ✓ | Client-side token discard + optional server blocklist |
| GET | /auth/me | ✓ | Current user profile |
| POST | /auth/refresh | ✓ | New access token |
| GET | /auth/oauth/:provider | ✗ | Redirect to Google/GitHub consent screen |
| GET | /auth/oauth/:provider/callback | ✗ | Exchange code → create/link user → redirect to SPA with token |
| PUT | /auth/password | ✓ | Change password |

### Users & Profiles
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /users/:id | ✓ | Public profile (name, avatar, bio, rating avg, listings) |
| PUT | /users/me | ✓ | Update profile fields |
| POST | /users/me/avatar | ✓ | Upload avatar (multipart) |
| GET | /users?search= | ✓ | User search (for friends) |

### Friends
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /friends | ✓ | My friends list + online status |
| GET | /friends/requests | ✓ | Incoming/outgoing pending requests |
| POST | /friends/requests | ✓ | Body `{ userId }` → send request (notification fired) |
| PUT | /friends/requests/:id | ✓ | Body `{ action: 'accept'|'decline' }` |
| DELETE | /friends/:id | ✓ | Unfriend |

### Categories & Products
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /categories | ✗ | All categories |
| GET | /products | ✗/✓ | Browse. Query: `?q=&category=&type=&minPrice=&maxPrice=&condition=&sort=newest|price_asc|price_desc&page=&limit=` |
| GET | /products/:id | ✗/✓ | Detail (increments views_count + logs recommendation event if authed) |
| POST | /products | ✓ | Create listing (multipart if images included, or JSON + separate image upload) |
| PUT | /products/:id | ✓ | Edit (seller only) |
| DELETE | /products/:id | ✓ | Soft archive (seller only) |
| GET | /users/me/products | ✓ | My listings |
| POST | /products/:id/images | ✓ | Add image (upload module) |
| DELETE | /products/:id/images/:imageId | ✓ | Remove image |

### Recommendations (AI module — Abdelali)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /recommendations | ✓ | Personalized feed: `?limit=12` |
| GET | /recommendations/similar/:productId | ✗/✓ | "You may also like" |
| GET | /trending | ✗ | Fallback: most viewed/sold this week (used for logged-out users & cold start) |

### Chat (REST part — Yassine)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /conversations | ✓ | Inbox: last message, unread count, other participant, product |
| POST | /conversations | ✓ | Body `{ productId?, participantId }` → get-or-create (idempotent: reuse existing conv between the 2 users for that product) |
| GET | /conversations/:id/messages | ✓ | Paginated history `?before=&limit=50` (403 if not participant) |
| POST | /conversations/:id/messages | ✓ | Fallback send if socket unavailable |
| PUT | /conversations/:id/read | ✓ | Mark as read |

### Notifications (Yassine)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /notifications | ✓ | `?unreadOnly=&limit=&page=` |
| PUT | /notifications/:id/read | ✓ | Mark one read |
| PUT | /notifications/read-all | ✓ | Mark all read |
| DELETE | /notifications/:id | ✓ | Dismiss |
| GET | /notifications/unread-count | ✓ | Badge polling fallback |

### Transactions — simulated payment (Abdelali backend / Simo UI)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /transactions | ✓ | Body `{ productId, paymentMethod, fakeCard }` → atomic buy (409 if already sold) |
| GET | /transactions/me | ✓ | My purchases + sales `?role=buyer|seller` |
| PUT | /transactions/:id/status | ✓ | Seller marks DELIVERED / buyer CANCELLED (state machine) |
| POST | /transactions/:id/review | ✓ | Body `{ rating, comment }` |

### Uploads (Simo)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /uploads/image | ✓ | Multipart, returns `{ url }`. Limits: 5MB, jpg/png/webp only, mimetype sniffing + random filename |

### GDPR (Abdelilah)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /gdpr/export | ✓ | JSON download of ALL user data (profile, listings, messages, transactions...) |
| POST | /gdpr/delete | ✓ | Body `{ password }` → anonymize/soft-delete account + cascade rules |
| POST | /gdpr/consent | ✓ | Record privacy-policy acceptance timestamp |

### Health & Status (Abdelilah)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /api/health | ✗ | `{ status: 'ok', uptime, timestamp }` — used by Docker healthcheck |
| GET | /api/status | ✗ | Detailed: DB reachable (`SELECT 1`), disk space, version, WebSocket server up, response times → powers the public /status page |

## 3.2 Example Request/Response

**POST /api/auth/register**
```json
// Request
{ "email": "sara@student.ma", "password": "Str0ng!Pass", "username": "sara_s",
  "firstName": "Sara", "lastName": "Benali" }

// 201 Response
{ "success": true, "data": {
    "token": "eyJhbGciOi...",
    "user": { "id": "9f1c...", "email": "sara@student.ma", "username": "sara_s",
              "firstName": "Sara", "avatarUrl": null, "preferredLanguage": "en" } } }

// 400 Response
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Invalid input",
    "details": [ { "field": "email", "message": "Invalid email format" },
                 { "field": "password", "message": "Min 8 chars, 1 number, 1 uppercase" } ] } }
```

**GET /api/products?category=electronics&sort=newest&page=1&limit=12**
```json
{ "success": true, "data": {
    "items": [ { "id": "p1", "title": "TI-84 Calculator", "price": 350.00,
      "currency": "MAD", "type": "ITEM", "condition": "good", "status": "ACTIVE",
      "primaryImage": "/uploads/abc123.jpg", "category": { "id": 1, "name": "Electronics" },
      "seller": { "id": "u2", "username": "yassine_k", "avatarUrl": null, "rating": 4.6 },
      "createdAt": "2026-09-20T10:00:00Z" } ],
    "pagination": { "page": 1, "limit": 12, "total": 47, "totalPages": 4 } } }
```

**POST /api/transactions** (the race-condition-safe buy)
```json
// Request
{ "productId": "p1", "paymentMethod": "demo-card", "fakeCard": { "number": "4242424242424242", "exp": "12/28", "cvc": "123" } }

// 201 → { "success": true, "data": { "transaction": { "id": "t1", "status": "PAID", "amount": 350.00 } } }
// 409 → { "success": false, "error": { "code": "ALREADY_SOLD", "message": "This item was just bought by someone else." } }
// 400 → { "success": false, "error": { "code": "SELF_PURCHASE", "message": "You cannot buy your own product." } }
```

## 3.3 WebSocket Events (Socket.IO — Yassine)

**Connection**: client connects with `auth: { token }`; server middleware verifies JWT, attaches `socket.userId`, joins room `user:<userId>`.

| Event (client → server) | Payload | Server action |
|---|---|---|
| `chat:join` | `{ conversationId }` | Verify participant → join room `conv:<id>` |
| `chat:leave` | `{ conversationId }` | Leave room |
| `chat:send` | `{ conversationId, content, tempId }` | Validate → persist → emit to room; `tempId` lets the sender match its optimistic UI bubble |
| `chat:typing` | `{ conversationId, isTyping }` | Relay to room (NOT persisted) |
| `chat:read` | `{ conversationId }` | Mark read → notify sender's other devices |
| `presence:ping` | — | Keepalive (socket.io heartbeat covers this) |
| `notifications:read` | `{ notificationId }` | Sync across the user's devices/tabs |

| Event (server → client) | Payload | When |
|---|---|---|
| `chat:message` | `{ id, conversationId, senderId, content, createdAt }` | New message to conv room |
| `chat:typing` | `{ conversationId, userId, isTyping }` | Typing indicator |
| `chat:read` | `{ conversationId, readBy, at }` | Read receipts |
| `conversation:new` | `{ conversation, firstMessage }` | To recipient's `user:<id>` room (new chat started with them) |
| `notification:new` | `{ id, type, title, body, entityType, entityId, createdAt }` | Any server-side event (friend request, order, review, message while not in chat) |
| `notification:read` | `{ ids }` | Cross-device sync |
| `presence:update` | `{ userId, isOnline, lastSeenAt }` | Broadcast to that user's friends on connect/disconnect |
| `product:updated` | `{ productId, status }` | e.g. item just sold → buyers' UIs can react (nice-to-have) |

**Delivery guarantee strategy**: sockets are the *fast path*; REST is the *source of truth*. On every socket reconnect the client refetches inbox + notifications. This kills the whole class of "message lost because socket dropped" bugs — say this sentence at the evaluation, it's gold.

---

# 4. Week-by-Week Timeline (4 Sprints)

## Assumptions & Working Agreement
- ~15–20h per person per week (school + life). Plan is sized for that. If someone has more time, they pull tasks from the *backlog*, never invent new scope.
- **Branch strategy**: `main` (always deployable) ← `dev` (integration) ← feature branches `feat/<name>/<thing>` (e.g. `feat/yassine/chat-socket`). PR into `dev`, reviewed by 1 teammate, merged. `dev` → `main` every Friday.
- **Commit rule (school requirement!)**: meaningful messages, conventional style: `feat(chat): add typing indicator`, `fix(auth): handle expired tokens`. Every member must have commits in every week they're active. No "fixed stuff" commits.
- Everyone codes. Even the PM commits (Docker, nginx, GDPR, health endpoints, legal pages, seed data).

## Meetings (Abdelilah organizes)
| Meeting | When | Duration | Purpose |
|---|---|---|---|
| Daily standup (Discord/WhatsApp) | Every day, 21:00 or agreed time | 10 min | 3 questions: did / will / blocked |
| Sprint planning | Sunday (start of each week) | 45–60 min | Confirm week tasks from this doc, adjust |
| Mid-week check | Wednesday | 20 min | Dependency unblocking, demo progress on `dev` |
| Sprint review + retro | Friday/Saturday | 45 min | Demo on `dev`, test `docker compose up` from clean state, update Kanban, 1 keep/1 fix |

**Tooling**: GitHub Projects board (free Kanban) with columns: Backlog → This Week → In Progress → In Review → Done. Abdelilah maintains it; every task in this doc becomes a card in Week 1.

---

## WEEK 1 — Foundations ("Skeleton week")
**Milestone (end of week): `docker compose up --build` runs nginx(HTTPS)+backend+db+frontend skeleton; register/login works end-to-end; DB schema merged; CI of manual smoke test passes.**

### Salah (Tech Lead) — heaviest week
- [ ] **D1**: Init monorepo, ESLint/Prettier, branch protection, GitHub board with Abdelilah. Define API conventions doc (this doc, sections 3 — share it).
- [ ] **D2–D3**: Design `schema.prisma` (ALL tables from section 2). Review session with Abdelali (1h, D3 evening). Generate first migration.
- [ ] **D3–D4**: Backend skeleton: app.js, error handler, env validation, Prisma singleton, health stub, folder structure. Express + Vite wired through nginx in Docker (with Abdelilah).
- [ ] **D5–D7**: Categories + Products CRUD API (the core resource everyone needs), with zod validation, pagination, filtering. Seed script v1 (categories, 5 demo users, 20 products).
- [ ] Ongoing: unblock everyone on Prisma/schema questions; start OAuth (shared with Abdelali) — pick provider, create OAuth client credentials.

### Abdelali (PO)
- [ ] **D1–D2**: Auth service: register/login/me with bcrypt + JWT (access token 15min–1h). Password rules + validation. Write it so Salah can review.
- [ ] **D3–D4**: Auth routes + middleware wired; frontend Login/Register pages skeleton (with Simo for styling later).
- [ ] **D5–D7**: OAuth 2.0 (with Salah): Google OAuth first (simplest docs), GitHub as stretch. Callback → find-or-create user → JWT. **Definition: OAuth login works in Docker.**
- [ ] Also D1: as PO, validate product naming decision, draft the "recommendations" data-collection plan (what events to log — see section 5, module 5.5).

### Abdelilah (PM)
- [ ] **D1**: Kickoff meeting. Create GitHub board, cards for Weeks 1–2. Set meeting schedule. Create shared doc/drive for eval materials.
- [ ] **D2–D4**: Docker: docker-compose.yml (db + backend + frontend + nginx), Dockerfiles, `.env.example`, Makefile, healthcheck so backend waits for Postgres (`pg_isready`). **You own the single-command deploy from day one.**
- [ ] **D3–D5**: nginx + HTTPS: self-signed cert script, reverse proxy for /api, /socket.io (with upgrade headers), and frontend. Test `https://localhost`.
- [ ] **D5–D7**: Draft REAL Privacy Policy + Terms of Service pages (content first in a doc, React pages next week). Start GDPR module reading (what export/delete must cover).

### Yassine (Real-time)
- [ ] **D1–D3**: Learn/prototype Socket.IO in isolation (small demo: two browser tabs chat). Understand handshake auth with JWT — this de-risks everything.
- [ ] **D3–D5**: Backend `sockets/` skeleton: connection auth middleware, rooms design (`user:<id>`, `conv:<id>`), presence tracking (is_online on connect/disconnect).
- [ ] **D5–D7**: Conversations REST endpoints (create/get inbox/history) against Salah's schema. Frontend SocketContext + AuthContext integration (with Simo).

### Simo (Frontend)
- [ ] **D1–D2**: Vite app scaffold, router, layout (Navbar/Footer), design system decision (Tailwind CSS recommended — fastest for a team), base UI components (Button, Input, Card, Modal).
- [ ] **D3–D4**: Home + Browse pages against mocked data, then swap to real `/products` API as Salah delivers it (D5+). Responsive breakpoints from day 1.
- [ ] **D5–D6**: i18n setup: i18next + language switcher + `en.json`/`fr.json`/`ar.json` scaffolds. **Arabic = RTL**: test `dir="rtl"` flip early, it's the sneaky one.
- [ ] **D7**: Login/Register page styling with Abdelali's working auth.

### Week 1 exit criteria (test Friday)
1. Fresh clone → `cp .env.example .env` → `docker compose up --build` → `https://localhost` shows the app. ✔
2. Register → login → JWT stored → `/auth/me` works. ✔
3. Seed data visible on Browse page. ✔
4. Google OAuth login works. ✔
5. Socket connects with token, presence flips `is_online`. ✔
6. All 5 members have meaningful commits on `dev`. ✔

---

## WEEK 2 — MVP ("Working marketplace week")
**Milestone (end of week): full buy-flow MVP — browse, view, sell (with images), chat in real time, simulated checkout, notifications. THIS IS THE NON-NEGOTIABLE GOAL. Everything in Week 3–4 is enhancement.**

### Salah
- [ ] Friends API (request/accept/list) — schema is his, Yassine consumes it for presence.
- [ ] Reviews API + product search improvements (text search on title/description).
- [ ] Transactions API hardening: the atomic buy (see §3.2, 409 on race) — pair with Abdelali if needed.
- [ ] Code reviews (budget 30 min/day) + keep `dev` deployable.

### Abdelali
- [ ] Transactions service: simulated payment flow (fake card validation: Luhn check for realism, status machine PENDING→PAID→DELIVERED), notifications fired on purchase.
- [ ] **Recommendation engine v1 (MUST START NOW)**: log events (view/chat/purchase) → score-based recommender (see §5.5). Ship v1 by D5 of week 2 if possible, else early week 3.
- [ ] Profile completeness: edit profile, avatar upload wiring (with Simo).

### Abdelilah
- [ ] Privacy Policy + Terms of Service React pages with REAL content (adapt to your project: what data you collect — email, name, images, messages; how stored; retention; contact).
- [ ] **GDPR module**: `/gdpr/export` (JSON of everything) + `/gdpr/delete` (anonymize account, cascade rules) + consent checkbox on register + GdprData page.
- [ ] **Health/Status module**: `/api/status` detailed endpoint + public `/status` page (DB up, uptime, version, ws status, disk).
- [ ] DevOps: volume persistence check (restart containers, data survives), logs cleanup, `make` targets.

### Yassine
- [ ] **Chat full loop (top priority of the whole project for points)**: `chat:send`/`chat:message` via rooms, persistence, history pagination, unread counts, typing indicator, read receipts.
- [ ] Notifications service: created on (message, friend request/accept, order placed/sold, review) → `notification:new` socket emit + REST list/read.
- [ ] Frontend Chat page: conversation list + window (with Simo pairing 1 day).
- [ ] Presence: `presence:update` to friends.

### Simo
- [ ] Sell flow UI: product form (title, desc, price, category, condition, type ITEM/SERVICE) + **image uploader** (drag&drop, preview, multi-file, client-side size/type validation) → `/uploads/image`.
- [ ] Product detail page (gallery, seller card, "Message seller" → creates conversation, "Buy now" → checkout).
- [ ] Checkout page: fake card form (Luhn-validated client side too), success/failure states, 409 "already sold" handling.
- [ ] Chat UI (pair with Yassine), notification bell + dropdown.
- [ ] i18n: translate all Week-1/2 UI strings into fr + ar; RTL polish.

### Week 2 exit criteria — "MVP Demo script" (run it Friday, record a video as backup)
1. Two browsers (incognito + normal) log in as two seeded users.
2. User A browses, filters by category, opens a product.
3. User B lists a new item with 2 images → appears in browse.
4. A messages B → B gets real-time message + notification + unread badge.
5. A buys B's item → simulated payment succeeds → both get notifications → product shows SOLD.
6. C tries to buy the same item in the other browser → gets 409 "already sold" (race condition demo).
7. Everything over HTTPS, from `docker compose up`, zero console errors.

---

## WEEK 3 — Modules & Polish ("Points week")
**Milestone: all 13 modules functionally complete on `dev`; recommendations visible; friends + reviews live; app fully translated in 3 languages.**

### Abdelali
- [ ] **AI recommendations v2**: improve scoring (category affinity from views/purchases, tag overlap, popularity decay by age, "similar items" endpoint), Home page "Recommended for you" section, cold-start fallback (trending + onboarding interests picker — 3 quick category choices at first login, cheap and impressive).
- [ ] Reviews flow polish + rating display on profiles.
- [ ] Prepare defense explanation of the recommender (be able to derive the score formula on a whiteboard).

### Salah
- [ ] Performance pass: DB indexes check (`EXPLAIN ANALYZE` on product browse), N+1 query audit in Prisma (`include` vs separate queries).
- [ ] OAuth second provider (GitHub) if week 2 left gaps; harden auth (rate limit login, basic brute-force protection).
- [ ] API-wide validation/error audit with Abdelali (consistency = eval points).
- [ ] Support everyone (floating).

### Abdelilah
- [ ] Deployment hardening: env var audit (nothing secret in repo), container resource limits, restart policies, clean-clone test on a teammate's machine.
- [ ] Status page v2: response-time measurements, prettier UI, auto-refresh.
- [ ] GDPR verification: export file completeness, delete anonymization audit, legal pages reviewed against actual behavior (evaluator WILL cross-check).
- [ ] Start assembling README (section 8 skeleton) + eval materials (demo script, screenshots).
- [ ] Prepare the "project management" story: board screenshots, meeting cadence, git stats per member.

### Yassine
- [ ] Friends system frontend loop with notifications (request → bell → accept → friends list with online dots).
- [ ] Chat robustness: reconnection resync, multiple tabs (same user), message ordering under concurrency, XSS-safe rendering (no dangerouslySetInnerHTML without sanitize).
- [ ] Notification center page + mark-all-read + deep links (click notification → goes to conversation/product/order).
- [ ] Stress test: 2 users × 3 tabs chatting simultaneously; document results (multi-user requirement).

### Simo
- [ ] Profile pages (own + public): avatar upload UI, bio edit, my listings, my reviews, friends tab.
- [ ] i18n completion: every string in 3 languages, language persisted per user, RTL fully working on Chat + Browse (hardest layouts).
- [ ] Accessibility & responsive pass: keyboard navigation, aria labels, focus states, mobile layout for all pages (subject requires responsive + accessible).
- [ ] UI polish: empty states, loading skeletons, toasts, error pages (404/500).

### Week 3 exit criteria
1. Logged-in home shows personalized "Recommended for you" that visibly changes after browsing items.
2. Full friends loop works with notifications.
3. Reviews can be left after a transaction and show on profiles.
4. All pages in EN/FR/AR with working RTL; language switcher persists.
5. `/status` page live; GDPR export downloads a complete JSON; account deletion anonymizes.
6. Mobile viewport (Chrome devtools) usable for the whole buy flow.

---

## WEEK 4 — Hardening & Defense ("Evaluation week")
**Milestone: feature freeze Monday. Bug-fix, test, document, rehearse. NOTHING new after Wednesday of week 4.**

### Everyone (whole-team days)
- [ ] **D1–D2 Feature freeze + bug bash**: everyone runs the full MVP demo script + Week-3 criteria on a clean Docker build; log every bug as a card; fix by owner; retest. Chrome-only compatibility check; **console must be clean** (enable "warnings" filter too).
- [ ] **D2–D3 Cross-review & understanding pass (AI-policy compliance)**: each member walks one OTHER member's module and must be able to explain it (pair sessions: Abdelali↔Salah, Yassine↔Simo, Abdelilah presents DevOps to all). Record any code nobody can explain → simplify or delete it. *Deleting an unexplainable feature scores better than keeping it.*
- [ ] **D3–D4 README + docs finalization** (Abdelilah leads, all contribute their sections — see §8).
- [ ] **D4–D5 Defense rehearsal ×2**: full 10-min demo + module tour + Q&A drill. Prepare answers: "Why Prisma?", "Explain your WebSocket handshake auth", "Show me the race-condition protection", "How does the recommender score items?", "What data does GDPR export?". Time-box each speaker.
- [ ] **D5**: Tag release `v1.0`, merge `dev`→`main`, final clean-clone deploy test, backup video of the demo (in case live demo fails).

### Individual week-4 focus
- **Abdelali**: recommender final tuning + defense prep; auth edge cases (expired token UX, duplicate email, weak password).
- **Salah**: DB/ORM final audit, indexes, migration cleanliness (`prisma migrate deploy` from scratch works), seed data richness (30+ products, images, conversations — a populated app demos 10× better).
- **Abdelilah**: README owner, demo script host, final Docker audit, legal pages proofread, git history audit (every member has meaningful commits — school checks this).
- **Yassine**: chat/notifications edge-case fixes, load sanity test (10 concurrent sockets), presence correctness.
- **Simo**: final UI/UX sweep, i18n string audit (no hardcoded text left — grep for it), accessibility final pass, favicon/branding.

### Week 4 exit criteria = Evaluation day checklist
See section 7 (Definition of Done) — run the entire checklist the day before submission.

## Dependency Map (what blocks what)

```
schema.prisma (Salah, W1)
   ├─► EVERYTHING backend (freeze it early!)
   ├─► Auth (Abdelali) ──► JWT middleware ──► protected routes
   │        └─► OAuth (Abdelali+Salah) needs auth service first
   ├─► Products CRUD (Salah) ──► Browse UI (Simo)
   │        ├─► Uploads (Simo) needs products routes to attach images
   │        ├─► Transactions (Abdelali) needs products + auth
   │        └─► RECOMMENDATIONS (Abdelali) needs: products data + events
   │             (views/purchases) → so it needs Products + Chat + Transactions
   │             logging in place ⇒ realistically W2-end/W3  ← biggest chain!
   ├─► Conversations schema ──► Chat REST (Yassine) ──► Chat sockets ──► Chat UI
   │        └─► Notifications (Yassine) triggered BY chat, transactions, friends
   ├─► Friends (Salah API) ──► presence to friends (Yassine) ──► friends UI (Simo)
   ├─► Docker skeleton (Abdelilah) ──► everyone's local dev parity (W1, unblocks all)
   └─► GDPR export (Abdelilah) needs most tables populated ⇒ W3 is right timing
i18n (Simo): independent early, but FINAL string freeze must come after all UI exists ⇒ W3
```

**Critical path**: Schema → Auth → Products → Transactions/Chat → Recommendations. Protect it: if anything on this path slips, cut from the *edges* (second OAuth provider, reviews UI polish, GitHub login) never from the path.

---

# 5. Module Implementation Guide (13 modules, 16 points)

## 5.1 Framework Frontend + Backend (2pts) — **Salah**
- **Approach**: React 18 + Vite SPA (react-router v6) ↔ Express REST API ↔ Prisma ↔ PostgreSQL. nginx serves SPA + proxies `/api`. Vite dev proxy so frontend devs never touch CORS in dev.
- **Time**: skeleton W1 (Salah ~8h), ongoing all project.
- **Proof at eval**: show the request lifecycle: component → api/client.js (JWT attached) → nginx → express route → controller → service → Prisma → Postgres.
- **Challenges**: beginners + first Express app → *mitigation*: strict folder convention (routes/controllers/services), Salah reviews the first PR of each new contributor personally. CORS confusion → *mitigation*: same-origin via nginx, CORS only enabled for Vite dev port.

## 5.2 Real-time WebSockets (2pts) — **Yassine**
- **Approach**: Socket.IO on the same HTTP server as Express; JWT verified in the `io.use()` handshake middleware; rooms `user:<id>` and `conv:<id>`; events per §3.3. nginx proxies `/socket.io` with `Upgrade` headers.
- **Time**: prototype W1 (~4h), full chat W2 (~12h), hardening W3 (~6h).
- **Challenges**: (1) nginx WS proxy misconfig → fix once in W1 with a minimal echo test. (2) Reconnect/lost messages → REST-refetch-on-reconnect strategy (§3.3). (3) Evaluator asks "raw ws vs socket.io?" → answer: socket.io IS websockets + engine.io upgrade handshake, reconnection, rooms; know the handshake packets (`0{...}` open frame etc.) well enough to show in devtools Network → WS.

## 5.3 User Interaction: chat + profiles + friends (2pts) — **Yassine** (UI pairing: Simo)
- **Approach**: 1-to-1 conversations tied to products (get-or-create pattern), profiles with avatar/bio/rating/listings, friendships with request/accept + presence dots.
- **Time**: W2 chat loop (~10h), W3 friends + profiles (~8h).
- **Challenges**: conversation dedupe (two users clicking "message seller" twice must reuse the conversation) → unique lookup on `(participant pair, product_id)` in a transaction. Friendship direction duplication → normalize `(min_id, max_id)` or check both directions.

## 5.4 Standard User Management / Auth (2pts) — **Abdelali**
- **Approach**: register/login with bcrypt (cost 10–12, built-in salt) + JWT access tokens; profile edit; avatar upload; online status via socket presence written to `users.is_online`; friends list on profile (module overlap with 5.3 is fine — it's one coherent user system).
- **Time**: W1 (~10h), polish W2–3 (~4h).
- **Challenges**: token storage XSS risk → store in memory + httpOnly refresh cookie if time allows, otherwise localStorage + honest explanation of trade-offs (evaluators respect knowing the trade-off). Password rules enforced on BOTH front and back (mandatory requirement).

## 5.5 AI-powered Recommendations (2pts) — **Abdelali**
- **Approach (realistic, no external AI API needed)**: an explainable **scoring recommender**:
  1. **Event tracking**: every product view (+1), search click (+1), chat start (+3), purchase (+5), like (+2) → `recommendation_events`.
  2. **User profile vector**: aggregate weights per category and per tag from the user's events (last 30 days, recency-decayed: `weight * 0.95^(days_ago)`).
  3. **Candidate scoring**: for each ACTIVE product not owned/seen: `score = 3*categoryAffinity + 2*tagOverlap(jaccard) + 1.5*popularity(views+sales, log-scaled) + 1*recency(newness) + 2*priceFit(within ±40% of user's median engaged price) − 4*alreadyViewed`.
  4. Serve top-N via `/recommendations`; "similar items" = same-category/tag overlap on the current product.
  5. **Cold start**: onboarding 3-interest picker + trending fallback.
- This is a legitimate "AI/ML-lite" system (content-based filtering with implicit feedback) — exactly the right ambition level, fully explainable, no GPU, no API keys, no cost.
- **Optional stretch (ONLY if v1 done by W3-D2)**: cosine similarity over TF-IDF vectors of product descriptions, or a "users who chatted about X also viewed Y" collaborative term — computed in JS nightly or on-demand with SQL.
- **Time**: events logging W2 (~3h, needs other modules emitting events), engine v1 W2-end (~6h), v2 + UI W3 (~8h).
- **Challenges**: dependency on populated data → seed script must generate realistic events for demo users (Salah + Abdelali). Empty recommendations look broken → trending fallback always. Defense question "is this really AI?" → answer: content-based recommendation with implicit feedback signals and decay — same family as real recommender systems, explain the formula on the whiteboard.

## 5.6 ORM (1pt) — **Salah**
- **Approach**: Prisma: `schema.prisma` = single source of truth, `prisma migrate dev/deploy`, relations with `include` for eager loading, transactions via `prisma.$transaction` (used in the buy flow!). Migrations committed to git.
- **Time**: folded into W1 schema work (~4h extra).
- **Challenges**: N+1 queries → use `include`/`select` deliberately; show one `EXPLAIN ANALYZE` in defense prep. Prisma vs SQL knowledge → Salah keeps a `raw-queries.md` with 2–3 `$queryRaw` examples to prove SQL understanding.

## 5.7 File Upload System (1pt) — **Simo**
- **Approach**: multer on backend (memory→disk), store under Docker volume `/app/uploads`, serve via nginx `/uploads/` alias (or express static). Validation: max 5MB, MIME sniffing (check magic bytes, not just extension), random UUID filenames (no path traversal), image-only. Frontend: drag&drop + preview + progress + client-side pre-validation.
- **Time**: W2 (~6h).
- **Challenges**: uploads lost on container rebuild → volume (Abdelilah wires it). Big-file DoS → size limits + rate limit upload route.

## 5.8 Notification System (1pt) — **Yassine**
- **Approach**: single `notifications` table + `notification.service.js` with `notify(userId, type, title, body, entity)` called from chat/transaction/friend/review services; instant push via `user:<id>` room; bell dropdown + full page; unread counts; read sync across tabs via `notification:read` event.
- **Time**: W2 (~5h), polish W3 (~3h).
- **Challenges**: notification spam on every message when chat is open → suppress MESSAGE-type notifications if the recipient is currently in that conversation room (check room membership server-side — slick detail evaluators love).

## 5.9 OAuth 2.0 (1pt) — **Abdelali + Salah (shared)**
- **Approach**: Google OAuth (authorization code flow): frontend redirects to `/auth/oauth/google` → Google consent → callback with `code` → backend exchanges code+secret for tokens → fetch profile → find user by `(provider, providerId)` or by email (link) → create if new → issue our JWT → redirect to SPA. GitHub identical shape if time.
- **Time**: W1 (~6h split).
- **Challenges**: redirect URIs must match exactly (Docker host!) → configure with `https://localhost`. Accounts without password → `password_hash NULL`, block password login for them with a clear message. Know the flow diagram cold for defense.

## 5.10 Multi-language i18n (1pt) — **Simo**
- **Approach**: `react-i18next`; namespaces per area; EN/FR/AR JSON files; language switcher in navbar; persist choice (user pref in DB + localStorage); `<html dir>` flips for Arabic; dates/prices via `Intl` with locale.
- **Time**: setup W1 (~3h), full translation pass W3 (~6h) — translations can be AI-assisted then human-checked.
- **Challenges**: RTL layout breaks (chat bubbles, margins) → use logical CSS properties (`margin-inline-start` not `margin-left`) FROM WEEK 1 — tell Simo this early. Hardcoded strings sneaking in → week-4 grep audit (`grep -rn ">[A-Z][a-z]" src/pages`). Backend messages (validation errors) → return error CODES, frontend translates them.

## 5.11 GDPR Compliance (1pt) — **Abdelilah**
- **Approach**: (1) Real Privacy Policy + ToS pages; (2) consent checkbox at register (timestamped in `gdpr_consent_at`); (3) **Right of access**: `/gdpr/export` builds complete JSON (profile, products, images refs, messages, transactions, reviews, notifications, events) → downloadable; (4) **Right to erasure**: `/gdpr/delete` with password confirm → anonymize (email → `deleted_<uuid>@anonymized`, null names, delete avatar, soft-delete) with documented cascade policy for messages (kept anonymized for the other party's conversation integrity — that's a real GDPR nuance, say it); (5) minimal data collection statement matching reality.
- **Time**: W2 (~8h), verification W3 (~3h).
- **Challenges**: legal text vs actual behavior mismatch → evaluator cross-checks; audit in W3. Delete breaking FKs → test with seeded data; choose anonymize-over-hard-delete and justify.

## 5.12 Health Check & Status Page (1pt) — **Abdelilah**
- **Approach**: `/api/health` (liveness, used by Docker HEALTHCHECK) + `/api/status` (readiness: DB `SELECT 1` timing, WS server flag, uptime, memory, version from package.json, disk usage of uploads volume) + public `/status` React page with auto-refresh (10s) and green/red indicators + response-time history (last 20 pings, in-memory).
- **Time**: W2 (~4h), v2 W3 (~3h).
- **Challenges**: don't leak sensitive info on the public status page (no env vars, no DB strings). Docker healthcheck flapping restarts → correct `start_period`.

## 5.13 (implicit, mandatory, not scored but pass/fail) — HTTPS, validation, responsive, no console errors
Owned collectively: Abdelilah (HTTPS), everyone (validation both sides), Simo (responsive/accessible/console-clean), Salah (final audit).

### Points ledger
| Module | Pts | Owner | Target week complete |
|---|---|---|---|
| Framework FE+BE | 2 | Salah | W1 (skeleton), continuous |
| WebSockets real-time | 2 | Yassine | W2 |
| User interaction (chat/profile/friends) | 2 | Yassine | W3 |
| User management/auth | 2 | Abdelali | W2 |
| AI recommendations | 2 | Abdelali | W3 |
| ORM | 1 | Salah | W1 |
| File upload | 1 | Simo | W2 |
| Notifications | 1 | Yassine | W2 |
| OAuth 2.0 | 1 | Abdelali+Salah | W1–2 |
| i18n (3 languages) | 1 | Simo | W3 |
| GDPR | 1 | Abdelilah | W2–3 |
| Health/status | 1 | Abdelilah | W2–3 |
| **Total** | **16** | | Buffer over the 14 minimum: even if ONE 2-pt module slips, you still pass. |

---

# 6. Risk Management

| # | Risk | Likelihood | Impact | Mitigation | Owner |
|---|------|-----------|--------|------------|-------|
| R1 | **Schema churn** blocks all parallel work | High | Critical | Schema designed & reviewed in W1 D2–D3, then FROZEN; only additive migrations approved by Salah | Salah |
| R2 | **Recommendations starve** (needs products + events + transactions first) | High | High (2pts) | Start event-logging hooks in W2 even before the engine exists; seed script generates fake browsing events for demo users; trending fallback always renders | Abdelali |
| R3 | **Mixed experience** — beginners stuck on React/Express/Prisma | High | High | Week-1 prototyping tasks before critical-path tasks; pair programming (Yassine↔Simo, Abdelali↔Salah); Salah budgets 30min/day for unblocking; "ask after 30 min stuck" rule | Abdelilah (enforces) |
| R4 | **Docker/HTTPS/nginx/WS proxy** rabbit hole eats days | Medium | High | Abdelilah does it W1-D2–D5 with a minimal echo-socket test; documented in `nginx/README.md`; fallback: demo with backend TLS directly if nginx WS proxy fights back | Abdelilah |
| R5 | **OAuth pain** (redirect URIs, client secrets, provider approval) | Medium | Medium (1pt) | Google "testing mode" OAuth client allows up to 100 test users instantly — no verification needed; redirect URI fixed to `https://localhost`; start W1-D5, GitHub provider is pure stretch | Abdelali+Salah |
| R6 | **Scope creep** (someone adds admin panels, real payments, mobile app...) | Medium | High | This doc IS the scope. New ideas → `BACKLOG.md`, reviewed only at Friday retro. PM has veto until Week-3 exit criteria are met | Abdelilah |
| R7 | **Integration hell in W4** (features work alone, break together) | Medium | Critical | `dev` branch integration daily; Friday clean-Docker test every week; W4 = freeze + bug bash only, no features after W4-Wednesday | Salah + Abdelilah |
| R8 | **Member unavailable** (exams, illness) ~inevitable in 4 weeks | Medium | High | Every module has a documented backup: Abdelali↔Salah (backend), Yassine↔Simo (frontend/realtime), Abdelilah's DevOps tasks pre-documented in Makefile+README so anyone can run deploy. Standups surface absence early | Abdelilah |
| R9 | **"Can't explain the code" at defense (AI policy violation)** | Medium | Critical | W4 cross-review pass; every PR author explains their diff in review; delete/simplify anything nobody understands; rehearse Q&A (§9) | Everyone |
| R10 | **Race conditions / concurrent-user bugs surface at eval** | Medium | High (mandatory req) | Atomic conditional UPDATE in buy flow (designed in, not bolted on); W3 multi-tab stress test; unique constraints in DB as last line of defense | Salah |
| R11 | **Lost demo data / volumes** the day before eval | Low | Critical | Rich seed script (`make seed`) regenerates a fully populated app in 1 minute; backup demo video recorded in W4; DB dump in repo-adjacent drive | Abdelilah |
| R12 | **i18n RTL breaks layout late** | Medium | Medium | Logical CSS properties from W1; AR smoke test every Friday; worst case: AR translation complete but RTL polish limited to key pages (still satisfies "3 languages") | Simo |
| R13 | Git history doesn't show all 5 members meaningfully | Low | High (school checks) | PR-per-feature culture from W1; Abdelilah audits `git shortlog -sn` every Friday; even docs/devops work committed properly | Abdelilah |

**Escalation rule**: any blocker older than 24h → raise at standup → PM reassigns/pairs/descopes within 48h. Descoping order (cut from the right): GitHub OAuth → reviews UI polish → similar-items endpoint → notification cross-tab sync → collaborative-filtering stretch. **Never cut**: chat, buy flow, auth, Docker deploy, the 12 committed modules.

---

# 7. Definition of Done

## 7.1 Per-feature checklists

**A feature is DONE only when ALL boxes are checked:**

### Global (every feature)
- [ ] Works through `docker compose up --build` on a clean clone (not just on the author's machine)
- [ ] HTTPS only; no mixed-content warnings
- [ ] Zero console errors AND warnings in latest Chrome while using the feature
- [ ] Backend validates input (zod) with proper 4xx codes; frontend validates before submit and shows field errors
- [ ] Responsive at 360px / 768px / 1440px widths
- [ ] All user-facing strings translated (EN/FR/AR) — no hardcoded text
- [ ] Loading state + empty state + error state exist in the UI
- [ ] PR reviewed by 1 teammate who can explain what the code does
- [ ] Meaningful commits; feature branch merged to `dev`

### Auth & Users
- [ ] Register → login → see own profile → logout → protected routes redirect to login
- [ ] Weak password rejected on both ends with the same rules; duplicate email → clear 409
- [ ] JWT expiry handled gracefully (redirect + toast, not a broken page)
- [ ] Google OAuth: new user creation AND returning-user login both work
- [ ] Avatar upload changes avatar everywhere (navbar, profile, product cards)
- [ ] Online status dot appears/disappears correctly for friends on login/logout

### Products & Upload
- [ ] Create listing with 3 images → appears in Browse with correct filter/category
- [ ] Upload rejects: >5MB, .pdf renamed to .jpg, and non-images (test all three!)
- [ ] Edit/delete only by owner (try as another user → 403)
- [ ] Search + filters + sort + pagination all work together

### Chat & Notifications
- [ ] Message appears in the other user's open chat in <1s without refresh
- [ ] Refresh mid-conversation → full history intact, no duplicates
- [ ] Kill/restart backend → client reconnects and resyncs automatically
- [ ] Two tabs same user → both update; unread counts correct
- [ ] Notification bell: count matches, click-through navigates, mark-all-read works
- [ ] No notification when already inside that conversation

### Transactions & Race Condition
- [ ] Buy own product → blocked with clear message
- [ ] Buy → status PAID → product SOLD → both parties notified → visible in Orders
- [ ] **Two browsers buy simultaneously → exactly ONE succeeds, other gets 409** (the money demo)
- [ ] Fake card without Luhn validity rejected client AND server side
- [ ] Review can be left only after purchase; shows on seller profile with correct average

### Recommendations
- [ ] Browse 3 electronics as user A → home feed shifts toward electronics within one refresh
- [ ] New user → sees onboarding picker or trending fallback (never an empty section)
- [ ] Sold/own products never recommended
- [ ] Abdelali can whiteboard the scoring formula from memory

### GDPR / Legal / Status
- [ ] Export downloads JSON containing profile, listings, messages, transactions (spot-check each)
- [ ] Delete account → cannot login → profile anonymized → other party's chat still renders ("Deleted user")
- [ ] Privacy Policy & ToS pages contain real, project-specific content (read aloud test: no lorem, no copied-Google text)
- [ ] `/status` shows DB + WS + uptime, auto-refreshes, leaks nothing sensitive

## 7.2 Testing approach (manual, structured)
- **Smoke script** (the Week-2 MVP demo script, §4): run every Friday, ~15 min.
- **Two-browser rule**: every social feature (chat, friends, buy, notifications) tested with 2 different users simultaneously — Chrome normal + incognito.
- **Bug bash (W4-D1/D2)**: everyone gets the full checklist (§7.1) and hunts bugs for 2h; cards labeled P0 (blocks demo/points) / P1 (embarrassing) / P2 (cosmetic). Fix all P0+P1.
- **Regression guard**: when fixing a bug, add the repro steps to the smoke script.
- Optional cheap win: a few Vitest unit tests on the recommender scoring function and the Luhn validator — pure functions, 20 min each, look great in defense. Not required.

---

# 8. README.md Structure (42-compliant)

Follow this skeleton exactly; Abdelilah owns assembly in W4, everyone writes their own sections.

```markdown
# 🛒 CampusCart — ft_transcendence
One-paragraph pitch + hero screenshot + tech badges.

## 👥 Team & Roles
| Member | Role | Responsibilities | Modules owned |
|--------|------|------------------|---------------|
| Abdelali | Product Owner | Auth backend, AI recommendations, DB/ORM support | User Management (2), AI Recommendations (2), OAuth (shared) |
| Salah | Tech Lead | DB schema, ORM, API architecture, backend core | Framework FE+BE (2), ORM (1), OAuth (shared) |
| Abdelilah | Project Manager | Coordination, DevOps/Docker, legal, status | Health/Status (1), GDPR (1) |
| Yassine | Developer | Real-time, chat, notifications, backend | WebSockets (2), User Interaction (2), Notifications (1) |
| Simo | Developer | Frontend UI/UX, i18n, upload UI | File Upload (1), i18n (1) |

## 📋 Project Management
- Methodology: weekly sprints, daily standups, GitHub Projects Kanban, PR reviews.
- Tools: GitHub (branches: main/dev/feat-*), Discord, board screenshots.
- Meeting cadence + how decisions were tracked.

## 🚀 Quick Start (single command — the most important section!)
git clone … && cd … && cp .env.example .env && docker compose up --build
→ https://localhost  (accept self-signed cert) — demo accounts listed here!

## 🏗 Architecture
- The diagram from §1.1 + container table + request lifecycle explanation.

## 🛠 Tech Stack & Justification
- The table from §1.3, expanded in prose (evaluators read this).

## 🗄 Database Schema
- ERD (mermaid erDiagram renders on GitHub!) + table summaries + key design decisions
  (why products+services in one table, why anonymize instead of hard-delete...).

## ✨ Features (with contributor per feature)
- Auth (email + Google OAuth) — Abdelali, Salah
- Marketplace browse/search/filter — Salah (API), Simo (UI)
- Sell items & services with image upload — Simo
- Real-time chat with typing & read receipts — Yassine
- Notifications — Yassine · Friends & presence — Yassine/Salah
- Simulated checkout with race-condition protection — Abdelali
- Personalized AI recommendations — Abdelali
- Reviews & ratings — Abdelali/Salah
- 3 languages incl. RTL Arabic — Simo
- GDPR export/erasure + Privacy Policy & ToS — Abdelilah
- Health & status page — Abdelilah
- Docker single-command deploy + HTTPS via nginx — Abdelilah

## 🧩 Modules & Points (16/14 required)
| Module | Type | Points | Justification (1–2 lines + where to see it in the app) |
(One row per module from §5 — justification says BOTH what it is and how to verify it live.)

## 🤝 Individual Contributions
- Per member: modules, main files/folders owned, notable PRs, git commit stats
  (`git shortlog -sne` output), and what they can demo/explain.
- Honest statement of pair-work (chat UI = Yassine+Simo, OAuth = Abdelali+Salah).

## 🔒 Security & Privacy
- Password hashing (bcrypt), JWT flow, validation (zod, both ends), upload hardening,
  rate limiting, HTTPS everywhere, GDPR features summary.

## 🌍 Internationalization
- EN/FR/AR + RTL approach (logical properties), how to add a language.

## 🧪 Testing
- Manual test protocol (§7.2), the two-browser demo script, bug-bash process.

## 📸 Screenshots / 🎥 Demo
- Gallery + link to demo video (record it in W4 as backup!).

## 📄 License / Acknowledgments
```

---

# 9. Appendix — Defense Preparation (drill these Q&A)

1. **"Explain a request from click to database."** — Salah & everyone (component → api client → nginx → route → controller → service → Prisma → SQL).
2. **"Why an ORM? Write me the raw SQL for your buy flow."** — Salah: conditional `UPDATE products SET status='SOLD' WHERE id=$1 AND status='ACTIVE'` inside a transaction.
3. **"How does your WebSocket authenticate?"** — Yassine: JWT in handshake `auth` payload, verified in `io.use` middleware before room joins.
4. **"Is Socket.IO really WebSockets?"** — Yassine: engine.io upgrade handshake (polling→ws), show the WS frames in devtools.
5. **"How does your recommendation engine work? Is it AI?"** — Abdelali: implicit-feedback content-based scoring; whiteboard the formula; honest about not being a neural net.
6. **"Show me the race condition protection live."** — Abdelali/Salah: two browsers, one 409.
7. **"What happens to data when a user invokes GDPR erasure?"** — Abdelilah: anonymization policy + why messages survive anonymized.
8. **"What does your app do if the DB dies?"** — Abdelilah/Yassine: healthcheck → status page red → API 503 with error handler → sockets stay up, chat queues/fails gracefully.
9. **"Who wrote this file?"** — every member answers for their own modules without hesitation. If anyone can't → fix it in W4 cross-review.
10. **"What would you improve with 2 more weeks?"** — prepared honest answer (real payments via escrow, Elasticsearch, Redis pub/sub for multi-instance sockets, automated tests, PWA/mobile).

## Quick-reference: env vars (`.env.example`)
```
# Server
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://localhost

# Database
DATABASE_URL=postgresql://market:market@db:5432/marketplace?schema=public
POSTGRES_USER=market
POSTGRES_PASSWORD=market
POSTGRES_DB=marketplace

# Auth
JWT_SECRET=change-me-in-real-life
JWT_EXPIRES_IN=1h
BCRYPT_ROUNDS=10

# OAuth (Google)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=https://localhost/api/auth/oauth/google/callback

# Uploads
MAX_UPLOAD_MB=5
UPLOAD_DIR=/app/uploads
```

## Final word
- **Week 1** = skeleton + schema + auth + Docker. **Week 2** = MVP money path. **Week 3** = all 13 modules green. **Week 4** = freeze, test, document, rehearse.
- The team that wins ft_transcendence evaluations is not the one with the most features — it's the one whose `docker compose up` never fails, whose demo never stalls, and where **every member can explain every line they own**.
- Print section 4. Tape it to the wall. See you at the defense. 💪

## Project management & DevOps

### Team workflow

- **Board:** GitHub Projects. Columns: Backlog → Ready → In progress → In review → Done, with WIP limits.
- **Sprints:** each sprint ends with a retro. The notes are in issue #30.
- **Branches:** never commit directly to `main`. Use `feat/…`, `fix/…`, `chore/…`, `docs/…`.
- **Pull requests:** one PR per issue, with `Closes #N` in the description. A PR needs a passing CI and a review before merging. This is enforced by the `main` branch ruleset.
- **Commits:** short and imperative (`feat: add status page`).

### Run the whole stack

```bash
cp .env.example .env          # then edit the values
docker compose up -d --build --wait
```

| Service | Address | Exposed to |
|---|---|---|
| App (nginx, HTTPS) | https://localhost:8443 | network |
| HTTP (redirect) | http://localhost:8080 | network |
| Status page | https://localhost:8443/status | network |
| Prometheus | http://localhost:9090 | localhost only |
| Grafana | http://localhost:3001 | localhost only |
| Prisma Studio | http://localhost:5555 | localhost only |
| PostgreSQL | localhost:5433 | localhost only |
| AI service | http://localhost:8000/health | localhost only |

nginx host ports can be changed with `NGINX_HTTPS_PORT` and `NGINX_HTTP_PORT` in `.env`.
Internal services (database, Prometheus, Grafana, Studio, AI service) are published on `127.0.0.1` only. Run `docker compose up -d --build <service>` after changing a service's code, because code is baked into the images.

### CI

GitHub Actions (`.github/workflows/ci.yaml`) runs on every pull request:
lint and tests for the backend and the frontend, then builds the Docker stack and checks `/api/health` and the main pages through nginx. SonarCloud analyses the code. `main` can only be updated through a pull request with green checks.

### Monitoring

- **Metrics:** the backend exposes Prometheus metrics, and Prometheus scrapes them.
- **Dashboards:** Grafana is provisioned from `grafana/` (datasource and dashboards as code, no manual setup). The admin password is `GRAFANA_ADMIN_PASSWORD` in `.env`.
- **Status:** `GET /api/status` returns the state of the backend and the database (HTTP 503 when degraded). The public `/status` page shows it and refreshes every 10 seconds.

### Secrets

`.env` is never committed. `.env.example` lists every variable with a safe placeholder.

### Log retention

Logs are kept 7 days, then the daily index is deleted — an ILM policy
(`monitoring/elasticsearch/ilm-policy.json`) bound to `logstash-*` by an
index template, both applied with `make elk-ilm`.

Archiving to cold storage was not implemented: there is no external
storage in this project and the logs carry no compliance requirement
that would justify keeping them longer. Retention is the enforced half
of the policy; archiving is a documented decision not to.

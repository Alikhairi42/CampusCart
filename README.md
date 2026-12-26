<div align="center">

# CampusCart — `ft_transcendence`

**A peer-to-peer student marketplace for the 1337 campuses in Morocco.**

![React](https://img.shields.io/badge/React_18-20232A?logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js_20-5FA04E?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_4-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_7-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker_Compose-2496ED?logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?logo=nginx&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?logo=jsonwebtokens&logoColor=white)
![Zod](https://img.shields.io/badge/Zod_4-3E67B1?logo=zod&logoColor=white)

<img src="Docs/media/presentation-demo.gif" alt="Animated walkthrough of the project presentation: layers, request pipeline, authentication, friendships and online presence" width="100%">

[My role](#my-role) · [Architecture](#architecture) · [Highlights](#engineering-highlights) · [Quick start](#quick-start) · [Presentation](#presentation)

</div>

Students publish and search listings by campus and category, add friends, see who is online, and use the app in English, French or Arabic (right-to-left). The whole stack runs in Docker behind an HTTPS Nginx gateway.

*This project has been created as part of the 42 curriculum by a-khairi, sel-hime, abismail, mlaidi.*

## My role

I'm **Abdelali Khairi (`a-khairi`)**, **Product Owner** and backend developer. I managed the backlog and priorities, and built the authentication, users and friends API.

| Area | What I built |
|---|---|
| **Authentication** | Register, login, logout and `verifyToken`. Passwords are hashed with `bcrypt`; a 1-hour JWT travels only in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie. Login allows 10 failed attempts per 15 minutes per IP. |
| **User management** | Public and private profiles. Each response lists its fields explicitly, so email and password hash never appear in a public profile. |
| **Friends** | Send, accept, decline, cancel and remove, with a PostgreSQL unique index that stops duplicate friendships when two people add each other at once. |
| **Online presence** *(with `sel-hime`)* | A 30-second HTTP heartbeat updates one timestamp. A user is online if it is less than 64 seconds old. |
| **Avatar upload** *(with `sel-hime`)* | Part of my profile-update endpoint. `sel-hime` built the upload pipeline and file-signature checks behind it. |

**The team**

| Member | Contribution |
|---|---|
| `mlaidi` | React frontend, design system, translations and RTL |
| `abismail` | DevOps: Docker, Nginx, CI, monitoring, logs and backups |
| `sel-hime` | Database schema, listings and search, uploads, GDPR export and deletion |

## Architecture

An MVC-style API with a separate service layer:

```mermaid
flowchart LR
    B[Browser<br/>React SPA] -->|HTTPS| N[Nginx]
    N -->|/api| R[Routes]
    subgraph Express API
        R --> M[Middleware<br/>JWT + Zod] --> C[Controller] --> S[Service] --> P[Prisma models]
    end
    P --> D[(PostgreSQL 16)]
```

| Layer | Responsibility |
|---|---|
| [Routes](backend/src/routes) | Map each path to its middleware and controller |
| [Middleware](backend/src/middleware) | Verify the JWT cookie, validate input with Zod, limit logins, handle uploads and errors |
| [Controllers](backend/src/controllers) | Read the request and shape the JSON response |
| [Services](backend/src/services) | Hold the business rules, independent of HTTP |
| [Models](backend/prisma/models) | Run the Prisma queries |

## Engineering highlights

### Letting PostgreSQL settle a race condition

If two students send each other a friend request at the same moment, both requests can pass the "does a friendship exist?" check, and a normal unique constraint treats `(A, B)` and `(B, A)` as different pairs. This index treats them as the same pair:

```sql
CREATE UNIQUE INDEX "friendships_unordered_pair_key"
ON "friendships" (
  LEAST("requester_id", "addressee_id"),
  GREATEST("requester_id", "addressee_id")
);
```

One insert succeeds. The other fails, and the [friend service](backend/src/services/friend.service.js) turns that error into a `409 Conflict`. See the [migration](backend/prisma/migrations/20261209113000_add_friendships_unordered_pair_key/migration.sql).

### Rejecting bad requests early

`POST /api/friends/requests` checks identity first, then the request body, and only then runs business logic:

```js
router.post("/requests", verifyToken, validate(friendRequestSchema, "body"), friendController.sendRequest);
```

Zod also strips unknown fields, so a profile update cannot slip in an `email` or `passwordHash`.

### Gallery

Click an image to see it at full size.

| | |
|:---:|:---:|
| [![Five backend layers, from route to model](Docs/media/02-architecture-layers.png)](Docs/media/02-architecture-layers.png)<br>**Backend layers** | [![A friend request traced through each layer](Docs/media/03-request-pipeline.png)](Docs/media/03-request-pipeline.png)<br>**Request pipeline** |
| [![Register and login flows ending in a secure cookie](Docs/media/04-auth-cookies.png)](Docs/media/04-auth-cookies.png)<br>**Authentication and cookies** | [![Friendship states and transitions](Docs/media/05-friendship-state-machine.png)](Docs/media/05-friendship-state-machine.png)<br>**Friendship state machine** |
| [![Two simultaneous friend requests resolved by a unique index](Docs/media/06-unordered-pair-index.png)](Docs/media/06-unordered-pair-index.png)<br>**Race condition and unique index** | [![Online status derived from a heartbeat timestamp](Docs/media/07-presence-heartbeat.png)](Docs/media/07-presence-heartbeat.png)<br>**Online presence** |

## Quick start

You need Docker with Compose v2, OpenSSL and a Unix-like shell (on Windows, use WSL). Run these commands from the repository root:

```sh
cp .env.example .env
cp backend/.env.example backend/.env
sh nginx/certs/generate-certs.sh
docker compose up --build -d --wait
```

Open **https://localhost:8443** and accept the self-signed certificate warning.

The example values are enough to try it locally. For anything else, replace every `change-me` value, and keep `POSTGRES_PASSWORD` in `.env` the same as the password inside `DATABASE_URL` and `DIRECT_URL` in `backend/.env`.

With GNU Make installed, these shortcuts are also available:

| Command | What it does |
|---|---|
| `make up` | Creates the certificate if needed, then builds and starts the app, backups and monitoring |
| `make demo` | Same as `make up`, plus sample users, friendships and listings |
| `make install` | Starts everything, including the Elasticsearch, Logstash and Kibana stack (keep the folder name `transcendence` for Nginx log parsing) |
| `make down` | Stops the containers and keeps the data |

## Presentation

The GIF and gallery come from our interactive project defense: [`presentation/index.html`](presentation/index.html). GitHub shows its source code, so download the file and open it in a browser. It is self-contained and works offline. Use the arrow keys to move between slides and steps.

More documentation: [disaster recovery](Docs/disaster-recovery.md) · [browser compatibility](Docs/browser-compatibility.md)

<sub>AI assistants were used as supervised helpers for translations, styling, testing and documentation.</sub>

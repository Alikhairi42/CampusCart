# 🛡️ CampusCart (`ft_transcendence`) — Defensive Security & OWASP Top 10 Audit Report

**Audit Date:** 2026-12-04  
**Scope:** Backend (`Express` / `Prisma` / `PostgreSQL`), Frontend (`React` / `Vite`), File Uploads, Infrastructure (`Docker` / `Nginx`), and Dependency Trees (`npm audit`).  
**Methodology:** Static source-code inspection and configuration review aligned with OWASP Top 10 (2021). This document contains defensive analysis and remediation patches only.

---

## 1. Executive Summary & Risk Score

The application demonstrates good foundational practices in several areas — notably Prisma parameterized queries (no raw SQL string concatenation), `bcrypt` password hashing, Zod request validation with uploaded-file cleanup on validation errors (`backend/src/middleware/validate.js`), and ownership verification on product deletion and friendship modification.

However, the audit identified several **Critical** and **High** severity vulnerabilities in **GDPR HTML rendering (Reflected XSS)**, **CSRF / Cookie configuration**, **unauthenticated PII exposure**, **missing rate limiting (especially on 6-digit 2FA TOTP verification)**, **2FA secret overwrite**, **file upload signature validation**, and **missing HTTP security headers**.

### Risk Summary

| Severity | Count | Overall Risk Rating |
|---|---:|---|
| 🚨 **CRITICAL** | 4 | **HIGH / CRITICAL** (Requires immediate remediation before production or evaluation) |
| 🟠 **HIGH** | 6 | |
| 🟡 **MEDIUM** | 4 | |
| 🟢 **LOW** | 3 | |
| **Total Findings** | **17** | |

---

## 2. Detailed Findings

---

### 🚨 CRITICAL

#### [CRIT-01] Reflected Cross-Site Scripting (XSS) in GDPR Account Deletion Confirmation Page
- **Category:** OWASP A03:2021 – Injection (Reflected XSS)
- **Affected File(s):**
  - `backend/src/controllers/gdpr.controller.js` (lines 30–41)
  - `backend/src/routes/gdpr.routes.js` (line 10)
- **Technical Explanation:**
  `confirmDeletePage` reads `req.query.token` directly from the URL query string and interpolates it unescaped into an HTML template string returned by `res.send(...)` (`Content-Type: text/html`):
  ```js
  const token = req.query.token;
  if (!token) return res.status(400).send("Missing token");
  res.send(`
    ...
    <input type="hidden" name="token" value="${token}">
    ...
  `);
  ```
  Because `token` is neither validated as a 64-character hex string nor HTML-attribute-encoded, any character such as `"` or `>` breaks out of the `<input>` attribute and executes arbitrary JavaScript in the application's origin (with full access to `localStorage` PII/chat transcripts and authenticated same-origin `fetch(..., { credentials: "include" })` API calls).
- **Recommended Fix:**
  Validate the token format strictly and HTML-escape any value rendered into HTML — or better, serve a static React confirmation route and have `POST /api/gdpr/confirm-delete` accept JSON only:
  ```js
  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));

  const confirmDeletePage = async (req, res) => {
    const token = req.query.token;
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        success: false,
        error: { code: "INVALID_TOKEN", message: "Invalid deletion token" },
      });
    }
    const safeToken = escapeHtml(token);
    res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'");
    return res.send(`
      <h2>Delete Your Account?</h2>
      <p>This action cannot be undone.</p>
      <form method="POST" action="/api/gdpr/confirm-delete">
        <input type="hidden" name="token" value="${safeToken}">
        <button type="submit">Confirm Deletion</button>
      </form>
    `);
  };
  ```

---

#### [CRIT-02] Missing `SameSite` Cookie Attribute, Mismatched `Secure` Flags & CSRF Risk on State-Changing Endpoints
- **Category:** OWASP A01:2021 – Broken Access Control / A05:2021 – Security Misconfiguration (CSRF)
- **Affected File(s):**
  - `backend/src/controllers/auth.controller.js` (lines 34–38, 73–83, 140–144, 227–236)
  - `backend/src/controllers/gdpr.controller.js` (lines 3–7, 45–47)
  - `backend/src/routes/gdpr.routes.js` (line 11)
  - `backend/src/app.js` (lines 16–20)
- **Technical Explanation:**
  1. Authentication cookies (`token` and `2fa_token`) are set without `sameSite` (`Strict` or `Lax`) and without explicit cookie `maxAge` matching the JWT expiration.
  2. `auth.controller.js` hardcodes `secure: true`, whereas `gdpr.controller.js` (`cookieOptions`) hardcodes `secure: false`. When `confirmDelete` calls `res.clearCookie("token", cookieOptions)`, the mismatch in `secure` flags can prevent browsers from clearing the cookie properly.
  3. `POST /api/gdpr/confirm-delete` accepts URL-encoded form submissions (`express.urlencoded({ extended: true })` in `app.js` line 20) with no anti-CSRF token. Similarly, JSON endpoints without `SameSite=Strict` or custom-header/CSRF verification remain exposed to cross-site form/fetch CSRF edge cases depending on browser defaults.
- **Recommended Fix:**
  Centralize cookie options in a shared utility with `sameSite: "lax"` (or `"strict"`), environment-aware `secure`, and explicit `maxAge`, and require a CSRF token (or custom header + `SameSite=Strict`) on state-changing routes:
  ```js
  // backend/src/config/cookies.js
  const isProd = process.env.NODE_ENV === "production";

  const authCookieOptions = (maxAgeMs) => ({
    httpOnly: true,
    secure: isProd || process.env.FORCE_HTTPS === "true",
    sameSite: "strict",
    path: "/",
    ...(maxAgeMs ? { maxAge: maxAgeMs } : {}),
  });

  module.exports = { authCookieOptions };
  ```
  Use `authCookieOptions(60 * 60 * 1000)` in `register`, `login`, `verify_2fa_login`, `logout`, and `gdpr.controller.js` (`clearCookie`). For `confirmDeletePage`, include a cryptographic CSRF token bound to a `SameSite=Strict` cookie or migrate the confirmation flow to a JSON-only API called by React.

---

#### [CRIT-03] Unauthenticated PII Leakage (`phone` & User Profile Scraping) and Over-Fetching Sensitive Columns (`passwordHash`, `twoFactorSecret`)
- **Category:** OWASP A01:2021 – Broken Access Control / A02:2021 – Cryptographic & Data Exposure
- **Affected File(s):**
  - `backend/src/routes/user.routes.js` (line 11)
  - `backend/src/controllers/user.controller.js` (lines 6–30)
  - `backend/prisma/models/user.model.js` (lines 4–21)
- **Technical Explanation:**
  1. `GET /api/users/:id` (`backend/src/routes/user.routes.js` line 11) has **no `verifyToken` middleware**, exposing user records publicly to unauthenticated requests.
  2. `user.controller.js` line 19 explicitly serializes **`phone: user.phone`** inside `getPublicProfile`, leaking private phone numbers to any anonymous visitor who queries a user UUID.
  3. `userModel.findUserById` (`backend/prisma/models/user.model.js` lines 10–21) and `FindUniqueUser` (lines 4–8) do not specify a Prisma `select` projection, meaning `passwordHash` and `twoFactorSecret` are fetched from PostgreSQL into application memory on every profile and `getMe` query. Any accidental `res.json(user)` or object spread would leak password hashes and 2FA TOTP secrets.
- **Recommended Fix:**
  - Require `verifyToken` on `GET /api/users/:id` (or remove `phone` from public profile responses unless the viewer is the account owner or an accepted friend).
  - Add strict `select` projections in `user.model.js` so `passwordHash` and `twoFactorSecret` are **only** returned by dedicated auth queries:
  ```js
  // backend/prisma/models/user.model.js
  const SAFE_USER_SELECT = {
    id: true,
    email: true,
    username: true,
    firstName: true,
    lastName: true,
    avatarUrl: true,
    bio: true,
    phone: true,
    campus: true,
    istwofactore: true,
    lastSeenAt: true,
    createdAt: true,
    products: { include: { images: true } },
  };

  const findUserById = async (id) => {
    return await prisma.user.findUnique({
      where: { id },
      select: SAFE_USER_SELECT,
    });
  };
  ```
  And in `user.controller.js` `getPublicProfile`, omit `phone` (and `email`) from public responses.

---

#### [CRIT-04] Zero Rate Limiting Across Auth, 6-Digit 2FA TOTP Verification, and Password-Checking Endpoints
- **Category:** OWASP A07:2021 – Identification and Authentication Failures
- **Affected File(s):**
  - `backend/src/app.js` (lines 16–35)
  - `backend/src/routes/auth.routes.js` (lines 15–22)
  - `backend/src/routes/gdpr.routes.js` (lines 9–11)
  - `backend/src/controllers/auth.controller.js` (lines 66–77, 178–257)
  - `nginx/nginx.conf` (lines 33–39)
- **Technical Explanation:**
  Neither Express nor Nginx configures rate limiting:
  1. **2FA Brute Force:** `POST /api/auth/2fa/verify-login` and `POST /api/auth/2fa/enable` validate a 6-digit TOTP (`1,000,000` possibilities) with a 5-minute `2fa_token` window (`auth.controller.js` line 70). Without per-IP/per-account attempt limits or token invalidation after failed guesses, an attacker with a stolen password can rapidly enumerate 6-digit codes.
  2. **TOTP Replay:** `authenticator.check(code, secret)` accepts the same 6-digit code multiple times within the 30-second window.
  3. **Credential Stuffing & Bcrypt CPU DoS:** `POST /api/auth/login`, `POST /api/auth/register`, and `DELETE /api/gdpr/delete` have no throttling, allowing unlimited password guessing and CPU exhaustion from repeated `bcrypt.compare` / `bcrypt.hash` calls.
- **Recommended Fix:**
  Install `express-rate-limit` in `backend/` and apply strict tiered limiters, plus Nginx `limit_req_zone` and 2FA attempt tracking:
  ```js
  // backend/src/middleware/rateLimit.js
  const rateLimit = require("express-rate-limit");

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: { code: "RATE_LIMITED", message: "Too many attempts. Please try again later." },
    },
  });

  const twoFactorLimiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: { code: "RATE_LIMITED", message: "Too many 2FA attempts. Please sign in again." },
    },
  });

  module.exports = { authLimiter, twoFactorLimiter };
  ```
  Mount `authLimiter` on `/login`, `/register`, `/api/gdpr/delete`, and `twoFactorLimiter` on `/2fa/verify-login`, `/2fa/enable`, `/2fa/disable`. Additionally, track failed 2FA attempts on the temporary session/DB record (clearing `2fa_token` after 5 failures) and store the last used TOTP time-step to prevent code replay.

---

### 🟠 HIGH

#### [HIGH-01] 2FA Secret Overwrite via `GET /api/auth/2fa/generate` Without Password or Already-Enabled Check
- **Category:** OWASP A07:2021 – Identification and Authentication Failures / A01:2021 – Broken Access Control
- **Affected File(s):**
  - `backend/src/routes/auth.routes.js` (line 19)
  - `backend/src/controllers/auth.controller.js` (lines 154–176)
- **Technical Explanation:**
  `GET /api/auth/2fa/generate` mutates database state (`twoFactorSecret`) on an HTTP `GET` request (violating idempotency and making it vulnerable to CSRF/prefetching) and does **not** check if 2FA is already enabled (`istwofactore === true`) or require password confirmation. If an attacker briefly gains session access (or triggers a cross-site `GET`), they can overwrite the victim's `twoFactorSecret`, locking the victim out or obtaining the new TOTP secret.
- **Recommended Fix:**
  Change the route to `POST /api/auth/2fa/generate`, verify `user.istwofactore` is `false`, and require the user's current password before generating a secret:
  ```js
  // backend/src/routes/auth.routes.js
  router.post("/2fa/generate", verifyToken, validate(passwordSchema, "body"), authController.generate2FA);

  // Inside generate2FA:
  const user = await userModel.findUserForTwoFactorDisable(userId);
  if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");
  if (user.istwofactore) {
    throw new AppError("2FA is already enabled", 400, "2FA_ALREADY_ENABLED");
  }
  const ok = await bcrypt.compare(req.body.password, user.passwordHash);
  if (!ok) throw new AppError("Incorrect password", 401, "INVALID_CREDENTIALS");
  ```

---

#### [HIGH-02] File Upload Validation Relies on Spoofable `Content-Type` Header & Serves Files Without `nosniff` / Sandbox Headers
- **Category:** OWASP A04:2021 – Insecure Design / A05:2021 – Security Misconfiguration
- **Affected File(s):**
  - `backend/src/middleware/upload.js` (lines 8–30)
  - `backend/src/app.js` (lines 36–38)
  - `nginx/nginx.conf` (lines 43–46)
- **Technical Explanation:**
  1. `upload.js` checks only `file.mimetype` (`["image/jpeg", "image/png", "image/webp"]`), which is a client-supplied multipart header and can be arbitrarily forged to upload HTML, SVG, scripts, or executables.
  2. `multer.diskStorage` omits a `filename` generator, creating files with no extension. When served by `express.static` (`app.js` lines 36–38) and proxied through Nginx (`nginx.conf` lines 43–46) without `X-Content-Type-Options: nosniff` or `Content-Security-Policy`, browsers may MIME-sniff extensionless files into active content (stored XSS).
- **Recommended Fix:**
  1. Validate file magic bytes on disk using `file-type` after `multer` finishes, deleting any file whose binary signature is not JPEG, PNG, or WEBP, and rename with a safe UUID + validated extension.
  2. Serve `/uploads/` with strict static-only headers in `nginx/nginx.conf` and `app.js`:
  ```nginx
  location /uploads/ {
      proxy_pass http://backend;
      proxy_set_header Host $host;
      add_header X-Content-Type-Options "nosniff" always;
      add_header Content-Security-Policy "default-src 'none'; sandbox" always;
  }
  ```

---

#### [HIGH-03] Missing HTTP Security Headers (`Helmet` / Nginx CSP, HSTS, `X-Frame-Options`) & No Explicit CORS Configuration
- **Category:** OWASP A05:2021 – Security Misconfiguration
- **Affected File(s):**
  - `backend/src/app.js` (lines 16–21)
  - `nginx/nginx.conf` (lines 20–54)
- **Technical Explanation:**
  Neither `helmet` in Express nor security headers in `nginx.conf` are configured. All HTML and API responses lack `X-Frame-Options` / `frame-ancestors` (clickjacking), `X-Content-Type-Options: nosniff` (MIME confusion), `Strict-Transport-Security` (SSL stripping), `Referrer-Policy`, and `Content-Security-Policy`. Additionally, `app.js` sets no explicit `cors` middleware, leaving CORS behavior implicit if backend is ever exposed directly.
- **Recommended Fix:**
  Install `helmet` and `cors` in `backend/`, and add hardened headers in `nginx/nginx.conf`:
  ```js
  // backend/src/app.js
  const helmet = require("helmet");
  const cors = require("cors");

  app.use(helmet());
  app.use(cors({
    origin: process.env.FRONTEND_URL || "https://localhost:8443",
    credentials: true,
  }));
  ```
  ```nginx
  # nginx/nginx.conf inside server (listen 443 ssl)
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  add_header X-Frame-Options "DENY" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  ```

---

#### [HIGH-04] Missing Startup Secret Validation (`config/env.js` Empty), JWT `purpose` Inconsistency & Premature Access Token Signing
- **Category:** OWASP A02:2021 – Cryptographic Failures / A07:2021 – Identification and Authentication Failures
- **Affected File(s):**
  - `backend/src/config/env.js` (empty file, 0 bytes)
  - `backend/src/middleware/auth.js` (lines 12–15)
  - `backend/src/controllers/auth.controller.js` (lines 220–224)
  - `backend/src/services/auth.service.js` (lines 35–39, 56–60)
  - `backend/src/controllers/gdpr.controller.js` (line 21)
  - `.env.example` (lines 22, 35, 40–43) & `backend/.env.example` (lines 2, 8)
- **Technical Explanation:**
  1. `backend/src/config/env.js` is empty; there is no startup check ensuring `JWT_SECRET` is defined and high-entropy. `.env.example` and `backend/.env.example` ship predictable placeholders (`change-me-in-real-life`, `super-secret`) which, if reused in deployment, allow attackers to forge arbitrary JWTs.
  2. In `auth.controller.js` line 221 (`verify_2fa_login`), the JWT payload `{ userId: user.id, email: user.email }` omits `purpose: "ACCESS"`, whereas `registerUser` and `loginUser` include `purpose: "ACCESS"`. Meanwhile, `verifyToken` (`auth.js` line 13) only blocks `decoded.purpose === "2FA_LOGIN"` instead of enforcing `decoded.purpose === "ACCESS"`.
  3. In `auth.service.js` lines 56–60, `loginUser` generates and returns a full `ACCESS` JWT even when `flag === true` (2FA required). Even though the controller currently discards it when `flag` is true, signing a full session token prior to 2FA verification is an unnecessary bypass risk if any future caller inspects `token`.
  4. `gdpr.controller.js` line 21 hardcodes `const baseUrl = "https://localhost:8443"`, breaking production domains and bypassing centralized config.
- **Recommended Fix:**
  Validate required environment variables at boot in `backend/src/config/env.js`, fix `verify_2fa_login` to sign `{ userId: user.id, email: user.email, purpose: "ACCESS" }`, enforce `decoded.purpose === "ACCESS"` in `verifyToken`, and only sign `token` inside `loginUser` when `!flag`:
  ```js
  // backend/src/config/env.js
  const { z } = require("zod");
  const envSchema = z.object({
    JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
    JWT_EXPIRES_IN: z.string().default("1h"),
    FRONTEND_URL: z.string().url(),
  });
  module.exports = envSchema.parse(process.env);
  ```
  ```js
  // backend/src/middleware/auth.js
  if (decoded.purpose !== "ACCESS") {
    return next(new AppError("Invalid authentication token", 401, "INVALID_TOKEN"));
  }
  ```

---

#### [HIGH-05] Unauthenticated Internal Metrics/Status & Exposed Infrastructure Surfaces (Prisma Studio, Root Container, Host Mount)
- **Category:** OWASP A05:2021 – Security Misconfiguration
- **Affected File(s):**
  - `backend/src/app.js` (lines 42–46)
  - `docker-compose.yaml` (lines 59–71, 134–143)
  - `backend/Dockerfile` (lines 1–25)
- **Technical Explanation:**
  1. `docker-compose.yaml` (lines 59–71) runs `studio` (`npx prisma studio` bridged via `socat`) unconditionally in the default Compose stack, exposing an unauthenticated database admin UI on `127.0.0.1:5555`.
  2. `backend/Dockerfile` runs the Node.js process as `root` (no `USER node` instruction) and installs `socat` and `netcat-openbsd` directly into the runtime image, increasing post-exploitation blast radius if a Node vulnerability is exploited.
  3. `/api/metrics` (`app.js` line 46) has no authentication middleware (only blocked at the Nginx layer on `nginx.conf` line 29), so any container on the Docker network or direct port access can scrape user/product counts and route metrics.
  4. `node-exporter` mounts the entire host root `/` (`docker-compose.yaml` line 140) with `pid: host`.
- **Recommended Fix:**
  - Move `studio` under `profiles: ["dev"]` so it never starts in production.
  - Run the backend container as non-root `USER node` and remove `socat` / `netcat-openbsd` from the production Dockerfile stage.
  - Protect `/api/metrics` with a bearer token (`metrics_bearer_token` in Prometheus) or bind it to an internal-only admin port.

---

#### [HIGH-06] Known Dependency Vulnerabilities (`npm audit`: 1 Critical & 3 High in Backend; 1 High in Frontend)
- **Category:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Affected File(s):**
  - `backend/package.json` / `backend/package-lock.json`
  - `frontend/package.json` / `frontend/package-lock.json`
- **Technical Explanation:**
  Running `npm audit` against both packages reported:
  - **Backend (23 vulnerabilities: 1 Critical, 3 High, 19 Moderate):**
    - `cross-spawn` `7.0.0 - 7.1.0` (**Critical** — command/argument injection on Windows; fix available via `npm audit fix`).
    - `effect` `<=3.22.0` via `@prisma/config` / `prisma` (**High** — ReDoS in `Schema.TemplateLiteral`).
    - `glob` `9.0.0 - 14.0.5` and `minimatch` `7.0.0 - 11.0.7` via `jest` / `nodemon` (**Moderate** — ReDoS / glob expansion).
  - **Frontend (1 vulnerability: 1 High):**
    - `ws` `8.0.0 - 8.22.2` (**High** — Memory exhaustion DoS via unbounded automatic pong responses; fix available via `npm audit fix`).
- **Recommended Fix:**
  Run non-breaking dependency updates immediately and audit lockfiles in CI:
  ```sh
  cd backend && npm audit fix
  cd ../frontend && npm audit fix
  ```
  Schedule a tested upgrade for `prisma` / `jest` / `nodemon` when patched non-breaking releases are available, and add `npm audit --omit=dev --audit-level=high` to `.github/workflows/ci.yaml`.

---

### 🟡 MEDIUM

#### [MED-01] Missing Upload-Directory Containment Check in `delete_avatar` & Product Image Unlinking
- **Category:** OWASP A01:2021 – Broken Access Control (Path Traversal Defense-in-Depth)
- **Affected File(s):**
  - `backend/src/services/user.service.js` (lines 17–23)
  - `backend/src/services/product.service.js` (lines 115–120)
- **Technical Explanation:**
  While `cleanupUploadedFile` (`user.service.js` lines 27–36) validates `path.dirname(resolvedPath) !== UPLOADS_DIR`, `delete_avatar` (line 20) and `product.service.js` `deleteProduct` (line 117) pass `path.join(__dirname, "../../", url)` directly to `deleteUploadedFiles` without verifying that the resolved path stays inside `UPLOADS_DIR`. Any malformed or injected relative path stored in `avatarUrl` or `ProductImage.url` could unlink unintended files on the backend filesystem.
- **Recommended Fix:**
  Route all file deletions through `cleanupUploadedFile` (using `path.resolve(UPLOADS_DIR, path.basename(url))` and checking `resolvedPath.startsWith(UPLOADS_DIR + path.sep)`).

---

#### [MED-02] Overly Permissive JSON Limit (`10mb`), Unbounded `description` Length & Unbounded User `products` Query
- **Category:** OWASP A04:2021 – Insecure Design (Resource Exhaustion / DoS)
- **Affected File(s):**
  - `backend/src/app.js` (line 18)
  - `backend/src/validators/product.validator.js` (line 54)
  - `backend/prisma/models/user.model.js` (lines 10–21)
- **Technical Explanation:**
  1. `app.js` line 18 sets `express.json({ limit: "10mb" })` globally for all routes.
  2. `postProductSchema` (`product.validator.js` line 54) accepts `description: z.string().optional()` with no `.max()` constraint, allowing multi-megabyte strings to be inserted into PostgreSQL and returned in `GET /api/products`.
  3. `userModel.findUserById` fetches all `products` and `images` with no `take` cap, risking memory/response bloat for accounts with large inventories.
- **Recommended Fix:**
  Lower `express.json({ limit: "100kb" })`, add `.trim().max(2000, "Description too long")` to `postProductSchema.description`, and cap `products` in `findUserById` (`take: 50, orderBy: { createdAt: "desc" }`).

---

#### [MED-03] `router.use` Wildcard Method Binding on `/api/users/me/avatar` & Unhandled `BLOCKED` Friendship Status
- **Category:** OWASP A05:2021 – Security Misconfiguration / A04:2021 – Insecure Design
- **Affected File(s):**
  - `backend/src/routes/user.routes.js` (line 13)
  - `backend/src/services/friend.service.js` (lines 17–25)
- **Technical Explanation:**
  1. `user.routes.js` line 13 mounts `router.use("/me/avatar", ...)` instead of `router.put` / `router.post`. `router.use` matches **all** HTTP methods (`GET`, `DELETE`, `OPTIONS`, etc.) and any nested path `/me/avatar/*`, executing `updateMyProfile` on unintended requests (e.g., a `GET` could trigger profile mutation if body/avatar logic runs).
  2. `friend.service.js` `sendFriendRequest` checks `ACCEPTED` and `PENDING` statuses, but ignores `BLOCKED` (defined in `FriendshipStatus` in `prisma/schema.prisma` line 16). If a `BLOCKED` row exists, it falls through to `createFriendship`, causing either a `500` unique-constraint crash (`P2002`) or allowing a blocked user to send a request in the reverse direction.
- **Recommended Fix:**
  Change `router.use("/me/avatar", ...)` to `router.put("/me/avatar", ...)`, and reject `check.status === "BLOCKED"` with `403 FORBIDDEN` in `sendFriendRequest`.

---

#### [MED-04] Sensitive User PII & Chat History Persisted in `localStorage` + Unconstrained `avatarUrl` URL Scheme
- **Category:** OWASP A02:2021 – Cryptographic Failures / A03:2021 – Injection (XSS Defense-in-Depth)
- **Affected File(s):**
  - `frontend/src/context/AuthContext.jsx` (lines 35–58, 74–78)
  - `frontend/src/pages/Messages/index.jsx` (lines 119, 136, 167, 196)
  - `backend/src/validators/auth.validator.js` (lines 30, 53)
- **Technical Explanation:**
  1. `AuthContext.jsx` caches the user object (`email`, `phone`, `campus`, `products`) in `localStorage` (`campus_cart_user`), and `Messages/index.jsx` persists full chat histories in `localStorage` (`campus_cart_conversations_${userKey}`). Unlike `HttpOnly` cookies, `localStorage` data remains readable after logout/session expiration on shared browsers and is accessible to any script executing on the origin.
  2. `z.string().url()` in `registerSchema` and `updatePofile` accepts arbitrary URL schemes (`javascript:`, `data:`) as long as the URL parses. Although React escapes text, passing unvalidated schemes into `src` or links creates unnecessary risk.
- **Recommended Fix:**
  Restrict `avatarUrl` to `http://` or `https://` (or local `/uploads/...`) using Zod `.refine((v) => !v || /^https?:\/\//i.test(v))`, avoid persisting `phone`/`email`/chat logs in `localStorage` (prefer `sessionStorage` or server-backed API state), and clear all user-scoped storage keys on logout.

---

### 🟢 LOW

#### [LOW-01] `lastSeenAt` Timestamp & `email` Exposed in Public / Product Responses
- **Category:** OWASP A01:2021 – Broken Access Control (Excessive Data Exposure)
- **Affected File(s):**
  - `backend/src/services/product.service.js` (lines 23, 59–63)
- **Technical Explanation:**
  `PRODUCT_SELECT` fetches `seller.lastSeenAt` and `getProducts` computes `product.seller.isOnline`, but leaves `lastSeenAt` attached to `product.seller` in the unauthenticated `GET /api/products` response, leaking exact user activity timestamps to anonymous scrapers.
- **Recommended Fix:**
  Delete `product.seller.lastSeenAt` after computing `isOnline`:
  ```js
  if (product.seller) {
    product.seller.isOnline = isUserOnline(product.seller.lastSeenAt);
    delete product.seller.lastSeenAt;
  }
  ```

---

#### [LOW-02] Verbose Error Logging (`console.error` / `console.log` of Full Error Objects)
- **Category:** OWASP A09:2021 – Security Logging and Monitoring Failures
- **Affected File(s):**
  - `backend/src/controllers/auth.controller.js` (lines 55, 104, 132, 149, 173, 201, 254, 269)
  - `backend/src/controllers/user.controller.js` (lines 28, 56)
  - `backend/src/controllers/product.controller.js` (line 72)
  - `backend/src/controllers/friend.controller.js` (lines 14, 44, 58, 83)
- **Technical Explanation:**
  Controllers log full raw error objects directly to stdout/ELK (`console.error(..., error)`), which can expose internal database schema details, file paths, or request metadata in centralized logs.
- **Recommended Fix:**
  Log only structured error summaries (`{ code: error.code, statusCode: error.statusCode, message: error.message }`) in production and reserve full stack traces for `NODE_ENV !== "production"`.

---

#### [LOW-03] Hardcoded `bcrypt` Cost Factor (10) & Missing `password` Strength Parity in `loginSchema`
- **Category:** OWASP A02:2021 – Cryptographic Failures
- **Affected File(s):**
  - `backend/src/services/auth.service.js` (line 22)
  - `backend/src/validators/auth.validator.js` (line 38)
- **Technical Explanation:**
  `registerUser` hardcodes `bcrypt.hash(password, 10)` instead of reading `Number(process.env.BCRYPT_ROUNDS) || 12` (recommended minimum 12 rounds for modern hardware). Additionally, `loginSchema` accepts `min(1)` while `registerSchema` enforces `min(8)` + uppercase + digit.
- **Recommended Fix:**
  Read `const rounds = Math.max(Number(process.env.BCRYPT_ROUNDS) || 12, 12);` in `auth.service.js`.

---

## 3. Security Hardening Checklist

Use this quick checklist before evaluation or production deployment:

- [ ] **Fix Reflected XSS (`gdpr.controller.js`):** Validate `token` as 64-char hex + HTML-escape or migrate GDPR delete confirmation to a React page + JSON endpoint.
- [ ] **Harden Cookies (`auth.controller.js`, `gdpr.controller.js`):** Centralize `httpOnly: true`, `sameSite: "strict"`, environment-driven `secure`, and matching `maxAge`.
- [ ] **Add Rate Limiting (`app.js`, `nginx.conf`):** Add `express-rate-limit` on `/api/auth/login`, `/api/auth/register`, `/api/auth/2fa/*`, and `/api/gdpr/delete`, plus 5-attempt lockout on `2fa_token` and TOTP replay prevention.
- [ ] **Lock Down `GET /api/users/:id` & `user.model.js`:** Require `verifyToken` (or strip `phone`), and add strict Prisma `select` projections excluding `passwordHash` and `twoFactorSecret`.
- [ ] **Fix 2FA Setup Endpoint (`auth.routes.js`):** Change `GET /api/auth/2fa/generate` to `POST`, require current password, and reject if 2FA is already enabled.
- [ ] **Verify Upload Magic Bytes (`upload.js`, `nginx.conf`):** Validate actual binary file signatures (e.g., `file-type`), assign safe extensions, and serve `/uploads/` with `X-Content-Type-Options: nosniff` + `Content-Security-Policy: default-src 'none'; sandbox`.
- [ ] **Add Security Headers & CORS (`app.js`, `nginx.conf`):** Enable `helmet()`, configure explicit `cors({ origin, credentials: true })`, and set `HSTS`, `X-Frame-Options: DENY`, `nosniff`, and `Referrer-Policy` in Nginx.
- [ ] **Validate Startup Env & JWT `purpose` (`config/env.js`, `auth.js`, `auth.controller.js`):** Fail fast on weak/missing `JWT_SECRET` (≥ 32 chars), add `purpose: "ACCESS"` in `verify_2fa_login`, and enforce `decoded.purpose === "ACCESS"` in `verifyToken`.
- [ ] **Harden Docker & Compose (`docker-compose.yaml`, `backend/Dockerfile`):** Put Prisma `studio` behind `profiles: ["dev"]`, switch `backend/Dockerfile` to `USER node`, remove `socat`/`netcat-openbsd`, and protect `/api/metrics`.
- [ ] **Patch Dependencies:** Run `npm audit fix` in both `backend/` and `frontend/` to resolve the critical `cross-spawn` and high `ws` advisories.

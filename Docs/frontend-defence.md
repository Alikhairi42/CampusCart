# CampusCart frontend — audit and defence brief for `mlaidi`

Snapshot: commit `6d6292e` on `main`, read on 2026-12-08.

How this was checked:
- I read every file under `frontend/src/`.
- I ran a clean `npm ci` and production build in a scratch copy. Local `frontend/node_modules` is stale; see A1.
- I ran ESLint, Vitest, `npm outdated` and `npm audit` (no `audit fix`).
- I loaded every route in headless Google Chrome 158 against the running backend.
- I compared the build with what the live nginx serves (`https://localhost:8443`).
- No source file was changed. This document is the only output file.

Paths are relative to the repo root unless they start with `src/`, which means `frontend/src/`.

---

# PART A — Inventory

## A1. Stack and build

**Runtime dependencies** (`frontend/package.json`, with the version resolved in `frontend/package-lock.json`):

| Package | Range | Locked |
|---|---|---|
| react / react-dom | ^18.3.1 | 18.3.1 |
| react-router-dom | ^7.18.4 | 7.18.7 (react-router 7.18.7) |
| i18next | ^26.4.2 | 26.4.2 |
| react-i18next | ^17.0.16 | 17.0.16 |
| i18next-browser-languagedetector | ^8.2.1 | 8.2.1 |
| axios | ^1.22.0 | 1.22.0 |
| lucide-react | ^1.48.0 | 1.48.0 |
| tailwindcss | ^4.3.3 | 4.3.3 |
| @tailwindcss/vite | ^4.3.3 | 4.3.3 (in `dependencies`, although only the build uses it) |

**Dev dependencies:**

| Package | Range | Locked |
|---|---|---|
| vite | ^7.3.8 | 7.3.8 (rollup 4.63.5, esbuild 0.28.2) |
| @vitejs/plugin-react | ^5.2.0 | 5.2.0 |
| vitest | ^4.1.12 | 4.1.12 |
| jsdom | ^25.0.1 | 25.0.1 |
| @testing-library/react | ^16.0.1 | 16.3.3 |
| eslint | ^9.13.0 | 9.39.5 |
| @eslint/js | ^9.13.0 | 9.39.5 |
| eslint-plugin-react | ^7.37.1 | 7.37.5 |
| eslint-plugin-react-hooks | ^5.0.0 | 5.2.0 |
| globals | ^15.11.0 | 15.15.0 |

**Local `frontend/node_modules` does not match the lockfile.**
- `axios` is missing.
- `vite` 5.4.21 is installed (lock: 7.3.8).
- `vitest` 2.1.9 is installed (lock: 4.1.12).
- `@vitejs/plugin-react` 4.7.0 is installed (lock: 5.2.0).
- `react-router-dom` 7.18.4 is installed (lock: 7.18.7).

Run `npm ci` before any local demo. The Docker build is unaffected: root `.dockerignore` excludes `**/node_modules` and `**/dist`, and `nginx/Dockerfile` runs `npm ci`.

**Vite config** (`frontend/vite.config.js`):
- plugins `react()` and `tailwindcss()` (lines 6–9);
- `build.chunkSizeWarningLimit: 1500` (line 11);
- dev server on port 5173, `host: true`, proxying `/api` and `/uploads` to `https://localhost:8443` with `secure: false` (lines 13–29);
- Vitest `environment: "jsdom"`.

There are no aliases and no `build.target`.

**Tailwind config:** there is no `tailwind.config.*` and no `postcss.config.*` (Tailwind v4 style). Configuration is the `@theme` block in `src/App.css` (see A8). No Tailwind plugins.

**ESLint** (`frontend/eslint.config.js`):
- `js.configs.recommended` plus the react and react-hooks recommended rules;
- `react/prop-types: off`, with a written justification;
- `no-unused-vars: warn`.

`npx eslint .` reports **0 problems**.

**Tests:** `npx vitest run` gives **3 files, 7 tests, all passing** (1.24 s):
- `src/__tests__/a11yAndRtl.test.jsx`
- `src/__tests__/friends.test.jsx`
- `src/__tests__/gdprAndUpload.test.jsx`

**Production build** (`npx vite build` after `npm ci` in a scratch copy, Node 22.19.0; the Docker build uses `node:20-alpine`):

```
vite v7.3.8 building client environment for production...
✓ 2071 modules transformed.
dist/index.html                     0.54 kB │ gzip:   0.33 kB
dist/assets/index-CitRr8nO.css     36.58 kB │ gzip:   7.37 kB
dist/assets/index-hK1L3M8_.js   1,076.56 kB │ gzip: 303.22 kB
✓ built in 2.71s
```

- Total `dist/`: 1,142,709 bytes. Public files: `hero-bg.svg` 11,949 B, `logo-1-cart-cap.svg` 8,555 B, `logo-icon.svg` 8,265 B, `default-avatar.svg` 259 B.
- **No warning was printed.** That is only because `chunkSizeWarningLimit` was raised to 1500 kB. The JS chunk is 1,076 kB, more than twice Vite's default 500 kB limit.
- **No code splitting.** There is exactly one JS chunk and one CSS file. There is no `React.lazy` and no dynamic `import()` anywhere in `src/`.
- **Why the chunk is so large.** `src/pages/Marketplace/MarketplaceFilters.jsx:3` imports `icons` from `lucide-react` (the map of every icon). Line 8 does `icons[name]` lookups, which prevents tree-shaking.
  - I rebuilt the scratch copy with only that import removed: **455.61 kB (145.17 kB gzip)**.
  - That one line costs about 620 kB raw and 158 kB gzip.
  - It renders nothing: every row of the live `categories` table has `icon = NULL`, and `backend/add_category.js` inserts names only.
- **What the live site serves.** `https://localhost:8443` serves the identical hashed files (`index-hK1L3M8_.js`, `index-CitRr8nO.css`), so the running container matches HEAD.
  - nginx sends the bundle **uncompressed**: `Content-Length: 1076561` even when the request asks for `Accept-Encoding: gzip, br`.
  - There is no `Cache-Control` or `Expires` header, only `ETag` and `Last-Modified`.
  - `nginx/nginx.conf` has no `gzip` or `expires` directive.

## A2. Structure

| Folder | Contents | Convention |
|---|---|---|
| `src/api/` | `client.js` (axios instance, error mapping), `index.js` (barrel) | camelCase `.js` |
| `src/components/ui/` | 14 presentational components plus the `getIconStyle` helper (`Icon.jsx`) and a barrel | PascalCase `.jsx`, one component per file |
| `src/components/layout/` | Header, Footer, LanguageSwitcher, MobileNavDrawer | PascalCase |
| `src/components/modals/` | ProductModal, ProductImageGallery, SellerBannerCard | PascalCase |
| `src/components/product/` | ProductCard, ProductSearch, `index.js` | PascalCase |
| `src/components/` | `PresenceHeartbeat.jsx`, `index.js` barrel | |
| `src/context/` | `AuthContext.jsx`, `index.js` | |
| `src/hooks/` | `useCategories.js`, `useListings.js` | `useX.js` |
| `src/pages/<Page>/index.jsx` | Marketplace, Profile, Friends, SignIn, SignUp, Status, PrivacyPolicy, TermsOfService, ConfirmDelete | folder per page; page-local components and hooks sit next to it |
| `src/pages/Profile/ProfileCard/`, `src/pages/Profile/ListingCard/` | profile sub-components and hooks | |
| `src/constants/` | `campuses.js` | |
| `src/utils/` | `avatar.js`, `downloadJson.js`, `productForm.js`, `upload.js`, `validation.js` | |
| `src/translate/` | `en.json`, `fr.json`, `ar.json` | |
| `src/__tests__/` | 3 test files | |
| `src/` | `main.jsx`, `App.jsx`, `App.css`, `i18n.js` | |

**Counts:**
- **24 components** under `components/`: 14 ui, 4 layout, 3 modals, 2 product, plus PresenceHeartbeat.
- **8 routed pages**, plus 1 empty page folder (ConfirmDelete).
- **13 page-local components**: HeroBanner, MarketplaceFilters, FriendListItem, FriendsPanel, AddProductModal, ProductImageUploader, ProfileListings, DeleteAccountModal, EditProfileModal, FriendActionButton, ProfileAvatarPicker, ProfileHeaderCard, SettingsModal. `PanelSection` is also defined inside `FriendsPanel.jsx`.
- **11 custom hooks**:
  - `useAuth`;
  - `useCategories`, `useListings` (in `src/hooks/`);
  - `useSignUpForm`, `useFriendsData`, `useFriendRequests`, `useProfileData`, `usePublicProfile`, `useAddProductForm`, `useEditProfileForm`, `useFriendshipStatus` (page-local).

**Empty or unused:**

| What | Evidence |
|---|---|
| `src/pages/ConfirmDelete/index.jsx` | **0 bytes**, not routed, not imported |
| `src/components/product/index.js` | not imported anywhere (`components/index.js` re-exports from the files directly) |
| `ProductSearchSort` export (`src/components/index.js:11`, `src/components/product/index.js:3`) | alias of ProductSearch; never imported |
| `getValidAvatarUrl`, `readImageAsDataUrl`, `DEFAULT_AVATAR_URL` (`src/utils/avatar.js`, re-exported at `src/context/index.js:2`) | no app code imports them. The comment at `avatar.js:24-26` ("Backend's registration validator strictly requires a valid URL") is no longer true: `registerSchema` has no `avatarUrl`. |
| `Avatar` props `editable` / `onEdit` (`src/components/ui/Avatar.jsx:11-12, 53-62`) | no caller passes `editable`, so the branch is dead |
| `type: 'ITEM'` (`src/pages/Profile/ListingCard/useAddProductForm.js:15`) | kept in form state, never sent |
| `setListings`, `refresh`, `error` returned by `useListings` (`src/hooks/useListings.js:40-48`) | the only consumer (`src/pages/Marketplace/index.jsx:35`) reads `listings` and `pagination` only |
| `public/default-avatar.svg` | not rendered anywhere. Only `isDefaultAvatar()` mentions its name, as a string to compare. |

## A3. Routing

`src/App.jsx:21-47` uses `BrowserRouter`. Every route sits inside one `Layout` route (Header, then `<main><Outlet/></main>`, then Footer).

| Path | Component | Protected? | How |
|---|---|---|---|
| `/` | Marketplace | no | — |
| `/marketplace` | `<Navigate to="/" replace/>` | — | — |
| `/profile` | Profile (own) | **yes** | `src/pages/Profile/index.jsx:34-35`: renders `null` while auth loads, then `<Navigate to="/signin">` if there is no user |
| `/profile/:id` | Profile (public) | no | if `:id` is the current user, it shows the own-profile view |
| `/friends` | Friends | **yes** | `src/pages/Friends/index.jsx:16-17`, same pattern |
| `/signin`, `/signup` | SignIn, SignUp | reverse-guarded | redirect to `/profile` if already signed in (`SignIn/index.jsx:20`, `SignUp/index.jsx:24`) |
| `/privacypolicy`, `/termsofservice`, `/status` | static pages / Status | no | — |
| `*` | `<Navigate to="/" replace/>` | — | `App.jsx:41`: an unknown path silently lands on the marketplace. There is no 404 page. |

- Protection is **per page**, not a route wrapper (no `<ProtectedRoute>`). It is purely cosmetic: the backend enforces auth with `verifyToken`.
- **No route is lazy-loaded.**
- `PresenceHeartbeat` sits inside `AuthProvider` but outside `BrowserRouter` (`App.jsx:24`). It uses no router hooks, so that is fine.

## A4. State

**Context.** There is one context: `AuthContext` (`src/context/AuthContext.jsx`).

It holds:
- `user`: the object from `/auth/me`. That is id, email, username, phone, bio, campus, firstName, lastName, avatarUrl, isOnline, products.
- `loading`.
- The functions `login`, `register`, `logout`, `updateProfile`, `deleteAccount`.

It is consumed through `useAuth()` in:
- Header, PresenceHeartbeat;
- Marketplace, Profile, Friends, SignIn, SignUp;
- SettingsModal;
- the hooks `useSignUpForm`, `useAddProductForm`, `useEditProfileForm`.

Language state lives in i18next, not React state. Every component that calls `useTranslation()` re-renders on `languageChanged`.

**Custom hooks:**

| Hook | Signature, then return value | Purpose |
|---|---|---|
| `useAuth()` | `() → context value` | read auth |
| `useListings(filters)` | `({campus, categoryId, search, sort, page}) → [listings, setListings, {error, pagination, refresh}]` | GET `/products` |
| `useCategories(enabled=true)` | `→ {categories}` | GET `/category` |
| `useSignUpForm()` | `→ {formData, gdprConsent, setGdprConsent, errorMessage, isSubmitting, updateField, handleSubmit}` | signup form |
| `useProfileData({id, currentUser})` | `→ {myListings, publicProfile, publicError, publicProducts, handleSaveProduct, handleDeleteListing}` | own listings plus public profile |
| `usePublicProfile(id, currentUserId)` | `→ {publicProfile, publicError, publicProducts}` | GET `/users/:id` |
| `useAddProductForm({isOpen, onClose, onAdd})` | form state, image handling, submit | new listing |
| `useEditProfileForm({isOpen, onClose})` | form state, avatar file, submit | edit profile |
| `useFriendshipStatus({targetUserId, currentUser})` | `→ {friendStatus, friendChecking, friendLoading, friendError, handleToggleFriend, handleRespondRequest}` | friend button with optimistic update and rollback |
| `useFriendsData(currentUser)` | `→ {friends, handleToggleFriend, handleFriendAccepted}` | GET `/friends` |
| `useFriendRequests(onFriendAccepted)` | `→ {requests, handleAccept, handleDecline}` | GET `/friends/requests` |

**Prop drilling.** I found nothing three or more levels deep. The deepest is two hops:
- `currentUser` goes `Profile` → `ProfileHeaderCard` → `FriendActionButton` (`Profile/index.jsx:67`, `ProfileHeaderCard.jsx:70`). Both could call `useAuth()` themselves.
- `Header` passes `user` to `MobileNavDrawer` (`Header.jsx:101`) even though the context is available.

**Duplicated state:**
- `myListings` (`src/pages/Profile/useProfileData.js:7-13`) is a copy of `user.products` from AuthContext. Adding or deleting a listing updates the copy only.
  - After adding, `useAddProductForm.js:141-143` calls **`window.location.reload()`**, a full page reload, to resynchronise. Salah introduced this in `aa05691` ("fix GDPR endpoint and product refresh").
  - After deleting, the context copy stays stale until the next `/auth/me`.
- The friend relationship is fetched separately by `useFriendsData`, `useFriendRequests` and `useFriendshipStatus`. Nothing shares the result.
- `ProductSearch` keeps a local `term` that mirrors the URL `search` param (`ProductSearch.jsx:15-19`). This is deliberate, for the 300 ms debounce.

## A5. Data fetching

**Client** (`src/api/client.js`):
- `axios.create({ baseURL: getBaseUrl(), withCredentials: true })` (lines 28-31).
- `getBaseUrl()` returns `${window.location.origin}/api` (line 6), or `http://localhost:3000/api` outside a browser.
- No default headers. No timeout, so axios waits forever.
- One **response interceptor** (lines 33-40):
  - On success it unwraps to `res.data`, so callers receive the server's `{success, data, pagination}` body.
  - On error it overwrites `err.message` with `getErrorMessage(err)` and rejects.
- `getErrorMessage` (lines 11-26) works in this order:
  1. no response → `errors.networkError`;
  2. `error.code` with a translation → the translated text;
  3. otherwise `error.message` from the server;
  4. otherwise the fallback.
- **There is no request interceptor and no 401 handling here.**

**Per-fetch behaviour:**

| Where | Endpoint | Loading shown? | Error handled? | Cleanup on unmount? | Can set state after unmount? |
|---|---|---|---|---|---|
| `AuthContext.jsx:37-58` | GET `/auth/me` | yes (`loading`) | only 401 (clears the session hint); other errors ignored | no | provider never unmounts, so no |
| `useListings.js:16-38` | GET `/products` | **no** | stored in `error`, but **Marketplace never reads it** | **no** | **yes**. Also **no abort**, so a slow earlier response can overwrite a newer one. |
| `useCategories.js:7-23` | GET `/category` | no | swallowed, falls back to `[]` | yes (`isMounted`) | no |
| `usePublicProfile.js:9-36` | GET `/users/:id` | **no**; renders nothing until data arrives | yes (`publicError`) | yes | no |
| `useFriendshipStatus.js:16-57` | GET `/friends/checkisfriend/:id` | yes (`friendChecking` disables the button) | yes | yes | no |
| `useFriendsData.js:15-26` | GET `/friends` | **no**; "no friends" empty state shows while loading | **swallowed** (`.catch(() => {})`) | **no** | yes |
| `useFriendRequests.js:7-16` | GET `/friends/requests` | **no** | **swallowed** | **no** | yes |
| `Status/index.jsx:10-19` | GET `/status` every 5 s | yes | any failure → `setStatus({})`, so every row shows "down" (line 14) | clears the interval; an in-flight request is not aborted | yes |
| `PresenceHeartbeat.jsx:11-33` | POST `/auth/heartbeat` every 30 s, and when the tab becomes visible | n/a | swallowed on purpose | **yes** (clearInterval, removeEventListener, `AbortController.abort()`) | no |
| `SettingsModal.jsx:19-31` | GET `/gdpr/export` | yes | yes | no | event handler |
| `useProfileData.js:26-34` | DELETE `/products/:id` | no | **swallowed** | — | — |
| `useFriendsData.js:32-47` | DELETE / POST friend | no | **swallowed** | — | — |

**`useEffect` dependency issues:**
- `src/hooks/useListings.js:34`: `useCallback(..., [filterKey]) // eslint-disable-line react-hooks/exhaustive-deps`. It reads `filters` from the closure and keys on `JSON.stringify(filters)`. This works, but the lint rule is suppressed.
- `src/components/product/ProductSearch.jsx:21-28`: the debounce effect depends on `onSearchChange`. `MarketplaceFilters.jsx:36` passes a new inline arrow on every render, so every parent re-render restarts the 300 ms timer. That is not a loop, but the dependency is unstable.
- `src/pages/Profile/ProfileCard/useEditProfileForm.js:26-39`: depends on the whole `user` object. Any `setUser` while the modal is open resets the form fields.
- No missing-dependency bugs otherwise. `npx eslint .` is clean, with the one suppression above.

## A6. Authentication on the client

- **How the app knows you are signed in:** `user !== null` in AuthContext. The JWT lives in the `token` cookie, which is `httpOnly`, `secure`, `sameSite: "strict"` (`backend/src/controllers/auth.controller.js:30-35, 63-68`). JavaScript cannot read it. axios sends it because of `withCredentials: true`.
- **What is stored where:**
  - In memory: the `user` object (including email and phone).
  - In `localStorage`:
    - `campuscart_has_session = '1'` (`AuthContext.jsx:6, 16-24`);
    - `i18nextLng` (the language detector's default cache: `caches: ['localStorage']`, read in `node_modules/i18next-browser-languagedetector`).
  - Nothing sensitive goes to `localStorage` or `sessionStorage`: no token, no email, no password.
- **Refresh:** on start, if the hint is `'1'`, `AuthProvider` calls `/auth/me` and restores `user` (`AuthContext.jsx:37-58`). If the hint is absent it does not call `/auth/me`. That is the point of the hint: logged-out visitors do not trigger a 401 on every page load (commit `ea84eba`, "add flag to enimin 401 error").
  - Consequence: if localStorage is cleared while the cookie is still valid, the app shows you as logged out.
- **Login and register:** POST, then `setSessionHint(true)`, then a second GET `/auth/me` to load the full profile (`AuthContext.jsx:60-78`). The login response has no `bio` or `products`.
- **On a 401:** only the bootstrap call reacts (it clears the hint). **There is no global 401 handler.**
  - The JWT expires after `JWT_EXPIRES_IN` (`1h`), but the cookie itself is a session cookie with no maxAge.
  - So after one hour the UI still shows you as logged in, and each protected action fails with the translated `errors.INVALID_TOKEN` text.
  - I reasoned this from the code; I did not observe it.
- **Logout:** POST `/auth/logout` (errors ignored), clear the hint, `setUser(null)` (`AuthContext.jsx:85-89`). It does not navigate anywhere.

## A7. Forms and validation

The backend schemas are in `backend/src/validators/auth.validator.js` and `backend/src/validators/product.validator.js`.

| Form | Field | Client-side check | Backend (Zod) | Match? |
|---|---|---|---|---|
| SignIn (`src/pages/SignIn/index.jsx`) | email | `type=email`, `required`, lowercased | `email()`, lowercased | ✅ |
| | password | `required` | `min(1)` | ✅ |
| SignUp (`src/pages/SignUp/useSignUpForm.js`) | firstName, lastName | `required` only (non-empty) | trim, **2–50** | ❌ a 1-character name passes the client and is rejected by the server |
| | username | `required` only | trim, **3–30** | ❌ |
| | email | regex `^[^\s@]+@[^\s@]+\.[^\s@]+$` (`utils/validation.js:7`) | `z.string().email()` | ≈ (different validators) |
| | phone | **required** (`useSignUpForm.js:43-47`) plus `^\d{10,15}$` | **optional**, `^\d{10,15}$` or `""` (`auth.validator.js:5-9`) | ❌ required versus optional |
| | password | ≥8 characters, one uppercase, one digit (`validation.js:15-18`) | same rules | ✅ |
| | gdprConsent | must be checked | `z.literal(true)` | ✅ |
| | avatarUrl | sent as `''` (`useSignUpForm.js:67`) | not in the schema, so Zod strips it | harmless dead field |
| EditProfile (`useEditProfileForm.js`) | first/last name | `required` | optional, 2–50 when present | ❌ no length check |
| | phone | optional, same regex | optional, same regex | ✅ |
| | campus | select, uppercased | enum, or `""` | ✅ |
| | bio | **no field in the UI** | `max(250)` | backend supports a field the UI does not offer |
| | avatar | type and 5 MB check (`utils/upload.js`) | multer and file-type | ✅ |
| AddProduct (`useAddProductForm.js`, `utils/productForm.js`) | title | `required` | trim, **1–120** | ❌ no max length on the client |
| | price | `Number.isNaN(price) || price < 0` is rejected, so **0 passes** (`productForm.js:26`); input has `min="0" step="0.01"` | `.positive()`, ≤ 99,999,999.99, two decimal places | ❌ a price of 0 is accepted by the client and rejected by the server |
| | categoryId | positive int | positive int ≤ 2147483647 | ✅ |
| | location | uppercased campus | enum | ✅ |
| | images | jpeg/png/webp, 5 MB, ≤ 6 | multer, same limits | ✅ |
| DeleteAccount | password | non-empty | checked by the service | ✅ |

**Why the mismatches matter.**
- The backend's validation error has the shape `{success:false, message, error:{code:"VALIDATION_ERROR", message, details}}` (`backend/src/middleware/validate.js:15-23`).
- `getErrorMessage` sees that `errors.VALIDATION_ERROR` exists in the locale file and returns the **generic** "Please check your input data." (`client.js:17-20`).
- So the field-specific server message ("Min 3 characters") and the `details` are thrown away.
- **Observed:** opening `/profile/not-a-uuid` rendered "Please check your input data."

## A8. Design system

The `@theme` block, verbatim from `src/App.css:3-48`:

```css
@theme {
  /* Font */
  --font-sans: 'Inter', sans-serif;

  /* Primary Colors (Brand Indigo) */
  --color-primary-50: #eef2ff;
  --color-primary-100: #e0e7ff;
  --color-primary-600: #4f46e5;
  --color-primary-700: #4338ca;

  /* Neutral Colors (Backgrounds, Borders, Text) */
  --color-neutral-50: #f8fafc;
  --color-neutral-100: #f1f5f9;
  --color-neutral-200: #e2e8f0;
  --color-neutral-300: #cbd5e1;
  --color-neutral-400: #94a3b8;
  --color-neutral-500: #64748b;
  --color-neutral-600: #475569;
  --color-neutral-700: #334155;
  --color-neutral-800: #1e293b;
  --color-neutral-900: #0f172a;

  /* Status Colors */
  --color-success-50: #f0fdf4;
  --color-success-500: #22c55e;
  --color-success-600: #16a34a;
  --color-success-700: #15803d;

  --color-danger-50: #fef2f2;
  --color-danger-100: #fee2e2;
  --color-danger-400: #f87171;
  --color-danger-500: #ef4444;
  --color-danger-600: #dc2626;
  --color-danger-700: #b91c1c;
  --color-danger-900: #7f1d1d;

  --color-warning-50: #fff7ed;
  --color-warning-500: #f97316;
  --color-warning-600: #ea580c;

  /* Typography Scale */
  --text-display: 2.25rem;  /* 36px - Hero & Page Headings */
  --text-title: 1.25rem;    /* 20px - Card & Modal Titles */
  --text-body: 0.875rem;    /* 14px - Standard Body & Inputs */
  --text-caption: 0.75rem;  /* 12px - Labels, Badges & Hints */
}
```

**Tokens:**
- **27 colour tokens**: primary 4, neutral 10, success 4, danger 7, warning 3.
- **4 font-size tokens**: display, title, body, caption.
- **1 font family** (`Inter`). No `@font-face` or font link loads it, so it falls back to the system sans-serif.
- **0 spacing tokens** and **0 radius or shadow tokens.**
- Component-level conventions: `getIconStyle(size, tone)` in `src/components/ui/Icon.jsx` (6 sizes, 8 tones), and the variant maps in `Button.jsx` (7 variants, 4 sizes), `Badge.jsx`, `Card.jsx`.

**Colour use.**
- No source file contains a literal hex or `rgb()` value. The real question is **token classes versus Tailwind default-palette classes**.
- Tailwind's `slate` palette has exactly the same hex values as `neutral`, and `indigo` the same as `primary`. They look identical but bypass the tokens.

| Where | Token colour classes (`primary/neutral/success/danger/warning-*`) | Default-palette classes (`slate/indigo/gray/red/green/rose/orange-*`) |
|---|---|---|
| `components/ui/` | **87** | **0**, apart from three `bg-black/NN` overlays (`Avatar.jsx:56`, `Modal.jsx:19`, `FilterPill.jsx:28`) |
| everything else | **39**, and **all 39 are in `PrivacyPolicy` (24) and `TermsOfService` (15)** | **150**: slate 77, indigo 38, gray 15, red 7, green 5, rose 4, orange 4 |

Outside `components/ui`, the ratio is **39 token : 150 raw, about 21% token**. Every other page and component outside `ui/` uses **0** token colours.

Some raw shades have no token at all: `indigo-200`, `indigo-400`, `indigo-900`, `slate-300` and others. A few page-level overrides fight the component variants, for example `bg-green-600` on a `variant="primary"` Button at `src/pages/Friends/FriendsPanel.jsx:99` and `ProfileCard/FriendActionButton.jsx:38`.

The first 20 raw palette classes outside `components/ui`:

```
src/App.jsx:11                         bg-slate-50
src/components/layout/Footer.jsx:9     bg-gray-900
src/components/layout/Footer.jsx:9     text-gray-400
src/components/layout/Footer.jsx:72    text-gray-500
src/components/layout/Footer.jsx:80    border-gray-800
src/components/layout/Footer.jsx:80    text-gray-500
src/components/layout/Header.jsx:12    bg-indigo-50
src/components/layout/Header.jsx:12    text-indigo-600
src/components/layout/Header.jsx:12    text-slate-600
src/components/layout/Header.jsx:12    text-slate-900
src/components/layout/Header.jsx:12    bg-slate-100
src/components/layout/Header.jsx:22    border-slate-200
src/components/layout/Header.jsx:64    text-slate-400
src/components/layout/Header.jsx:64    text-rose-600
src/components/layout/Header.jsx:64    bg-rose-50
src/components/layout/Header.jsx:89    text-slate-600
src/components/layout/LanguageSwitcher.jsx:44  border-slate-200
src/components/layout/LanguageSwitcher.jsx:54  bg-indigo-50
src/components/layout/LanguageSwitcher.jsx:54  text-indigo-600
src/components/layout/LanguageSwitcher.jsx:54  border-indigo-200
```

Files with the most raw palette classes:

| Raw classes | File |
|---|---|
| 17 | LanguageSwitcher |
| 14 | ProductCard |
| 11 | ProductImageUploader |
| 11 | FriendsPanel |
| 10 | Header |
| 8 | HeroBanner |

**Font sizes.**
- Token classes: 48 uses, 24 of them outside `ui/`, almost all in the two legal pages.
- Default-scale classes: 84 uses, 80 of them outside `ui/` (`text-sm` 26, `text-xs` 25, `text-lg` 12, `text-2xl` 7, `text-base` 6, `text-4xl` 3, `text-3xl` 3, `text-xl` 2).
- `text-display` is used **0 times**. Page headings use `text-2xl`, `text-3xl` or `text-4xl` instead.
- Overall, about **36% token**.

**Spacing.** 350 spacing utilities, all on Tailwind's default scale (`p-*`, `m-*`, `gap-*`, `space-*`). There are 0 arbitrary values and 0 spacing tokens, so there is nothing to measure against.

**Verdict.** There is a real, small component library in `components/ui/` that is built on the tokens: Button, Card, Modal, FormField, Badge, FilterPill and others, 87 token classes against 0 raw ones. The pages and the layout chrome, however, style themselves with the default Tailwind palette.

Said plainly: **this is a token file and a component kit that exist beside mostly hardcoded page styling.** The visual result is consistent only because `slate` = `neutral` and `indigo` = `primary`.

## A9. Internationalisation

- **Key counts:** `src/translate/en.json` 318, `fr.json` 318, `ar.json` 318 (leaf keys). **No key is missing from any file**; I diffed all three pairwise.
- **Setup** (`src/i18n.js:9-22`): `LanguageDetector` + `initReactI18next`, all three resources bundled into the JS, `fallbackLng: 'en'`, `interpolation.escapeValue: false` (safe because React escapes text).
- **Detector:** no detector options are passed, so the defaults apply. From the library source:
  - `order: ['querystring','cookie','localStorage','sessionStorage','navigator','htmlTag']`;
  - `lookupQuerystring: 'lng'`;
  - `caches: ['localStorage']` under the key `i18nextLng`.
  - So `?lng=ar` works and the choice persists.
- **No plural or interpolation features are used.** Composite strings are built by concatenation, for example `` `${t('campuses.filterSubtitle')}: ${t(...)}` `` (`MarketplaceFilters.jsx:52`) and `{t('status.uptime')}: {status.uptime ?? '—'}s` (`Status/index.jsx:36`).

**Hardcoded user-facing text** (not through `t()`):

| File:line | Text |
|---|---|
| `src/components/layout/Footer.jsx:21` | `CampusCart` (brand name; acceptable) |
| `Header.jsx:28`, `Footer.jsx:18` | `alt="CampusCart"` (brand) |
| `SignIn/index.jsx:60`, `SignUp/index.jsx:74` | `placeholder="name@example.com"` |
| `SignUp/index.jsx:83` | `placeholder="0612345678"` |
| `SignIn:69`, `SignUp:93`, `DeleteAccountModal.jsx:51` | `placeholder="••••••••"` |
| `AddProductModal.jsx:69` | `placeholder="0.00"` |
| `AddProductModal.jsx:68` | `|| 'Price'` fallback, plus `.replace('($)', '')` applied to a translation |
| `AddProductModal.jsx:86` | `|| 'Description...'` fallback |
| `ProductCard.jsx:11-14`, `ProductModal.jsx:50-53` | `` `$${price.toFixed(2)}` ``: the **currency symbol and number format are hardcoded**. Arabic shows `$79487.00` (observed). No `Intl.NumberFormat`. |
| `Status/index.jsx:36` | `s` unit suffix and `'—'` |
| `Status/index.jsx:37` | raw ISO timestamp, not localised |
| `src/components/ui/Avatar.jsx:8` | default `alt = 'Avatar'` (English; every current caller passes an alt) |
| `LanguageSwitcher.jsx:6-10` | `English`, `Français`, `العربية` (correct: language names are shown in their own language) |

**RTL**
- **How `dir` is set:** `src/i18n.js:24-34`. `updateHtmlDirection(lng)` sets `document.documentElement.dir` to `'rtl'` when the language starts with `ar`, otherwise `'ltr'`, and sets `documentElement.lang`. It runs once at start-up and on every `languageChanged` event.
- `index.html` hardcodes `<html lang="en" dir="ltr">`; that is overwritten at start-up.
- **Observed:** `/?lng=ar` rendered `<html lang="ar" dir="rtl">` in headless Chrome. The only Latin text on the Arabic marketplace was the brand, product data, `AR`, and `$`.
- **Physical direction utilities.** 18 source lines use a physical utility (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `border-l`, `bg-gradient-to-r`, `object-right`). **Every one of them is paired with a manual `rtl:` override on the same line**, so none is unmirrored:

```
src/components/modals/SellerBannerCard.jsx:17    text-left rtl:text-right
src/components/product/ProductSearch.jsx:45      left-3.5 rtl:left-auto rtl:right-3.5
src/components/product/ProductSearch.jsx:53      pl-10 pr-4 rtl:pl-4 rtl:pr-10
src/components/product/ProductCard.jsx:56        text-left rtl:text-right
src/components/ui/Avatar.jsx:67                  right-0 rtl:right-auto rtl:left-0
src/components/ui/FormField.jsx:25               ml-1 rtl:ml-0 rtl:mr-1
src/components/ui/FormField.jsx:37               pr-10 rtl:pr-4 rtl:pl-10
src/components/ui/FormField.jsx:46               right-3 rtl:right-auto rtl:left-3
src/components/ui/FormError.jsx:12               text-left rtl:text-right
src/components/ui/Modal.jsx:29                   right-4 rtl:right-auto rtl:left-4
src/components/layout/LanguageSwitcher.jsx:79    right-0 rtl:right-auto rtl:left-0
src/pages/Friends/FriendsPanel.jsx:30            pr-1 rtl:pr-0 rtl:pl-1
src/pages/Friends/FriendsPanel.jsx:85            md:border-l md:rtl:border-l-0 md:rtl:border-r md:pl-6 md:rtl:pl-0 md:rtl:pr-6
src/pages/Friends/FriendListItem.jsx:22          text-left rtl:text-right
src/pages/Marketplace/HeroBanner.jsx:16          object-right rtl:object-left
src/pages/Marketplace/HeroBanner.jsx:19          bg-gradient-to-r rtl:bg-gradient-to-l
src/pages/Profile/ListingCard/ProductImageUploader.jsx:36  right-1 rtl:right-auto rtl:left-1
src/pages/Profile/ProfileCard/ProfileHeaderCard.jsx:29     sm:text-left rtl:sm:text-right
```

- Each of these should be a logical utility (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `border-s`), which mirrors itself and halves the class count.
- Logical utilities are actually used only 14 times: `ps-6` ×13 in the legal-page lists and `text-start` ×1 (`HeroBanner.jsx:22`).
- The project uses **34 `rtl:` overrides** in total. I checked in the built CSS that they compile, for example `@media(min-width:40rem){.rtl\:sm\:text-right:where(:dir(rtl),[dir=rtl],[dir=rtl] *){text-align:right}}`.
- Directional icons are flipped: `rtl:rotate-180` on ArrowLeft (`Profile/index.jsx:48`) and on the Pagination chevrons (`Pagination.jsx:29, 42`).

## A10. Browser compatibility

- **There is no `browserslist`** (no `.browserslistrc`, no `browserslist` key in `package.json`).
- **The Vite build target is not set**, so Vite 7's default `'baseline-widely-available'` applies. The Vite source (`node_modules/vite/dist/node/chunks/logger.js:146-151`) defines it as **`["chrome107","edge107","firefox104","safari16"]`**.
- **The CSS needs more than that.** The Tailwind v4 output contains 41 `@property`, 34 `oklch(`, 14 `color-mix(` (in 7 `@supports` fallback blocks), 5 `@layer` and 38 `:where(`. Tailwind v4's documented minimum is Safari 16.4, Chrome 111 and Firefox 128; that comes from Tailwind's documentation, not from a file I read (see UNVERIFIED).
- **No polyfills are shipped**: no `@vitejs/plugin-legacy`, no core-js.
- The app loads as `<script type="module">`, so a browser without ES modules gets an empty `#root`.
- The APIs used are `AbortController`, `URL.createObjectURL`, `FileReader`, `Blob`, `localStorage` and `document.visibilityState`. All are older than the targets above.
- **Supported, from the config:** recent evergreen Chrome, Edge, Firefox and Safari. The JS is compiled for Chrome/Edge 107+, Firefox 104+ and Safari 16+. The effective floor is set by Tailwind v4's CSS features (see UNVERIFIED). No IE, no legacy Edge.
- **Actually tested by me:** headless Google Chrome 158 only. Firefox and Brave are installed on this machine but I did not run them. The claim "Chrome, Firefox, Brave tested" in `readme_team.md:38` is unverified.

## A11. Accessibility

**Images without `alt`:** none missing. The `ProductImageGallery.jsx:46` thumbnails use `alt=""`, which leaves their buttons (line 35) without an accessible name.

**Inputs without an associated label:**
- `src/components/ui/FormField.jsx:23` uses `htmlFor={props.id}`, but **only `DeleteAccountModal` passes an `id`**. Every FormField in SignIn, SignUp, EditProfile and AddProduct has an unassociated `<label>`.
- `src/components/ui/Select.jsx:15` and `Textarea.jsx:13`: `<label>` with no `htmlFor`, and the control has no `id`.
- `src/components/product/ProductSearch.jsx:48` (search input, placeholder only) and `:59` (sort `<select>`) have no label.
- `AddProductModal.jsx:42` and `ProductImageUploader.jsx:14` have `<label>` elements attached to no control.
- The Checkbox (`ui/Checkbox.jsx`) wraps its input, which is correct.

**Icon-only buttons without `aria-label`:**

| File:line | Button | Note |
|---|---|---|
| `Header.jsx:85` | mobile menu toggle | no name at all, no `aria-expanded` |
| `Header.jsx:60` | logout | `title` only |
| `ProfileHeaderCard.jsx:61` | settings | `title` only |
| `ui/Modal.jsx:27` | close | no `type` attribute either |
| `ui/FormField.jsx:43` | show/hide password | |
| `ui/Pagination.jsx:23, 36` | previous / next | |
| `ProductImageUploader.jsx:33` | remove photo | |
| `ProductImageGallery.jsx:35` | thumbnails | |

`aria-*` appears exactly once in the app: `role="dialog" aria-modal="true"` at `Modal.jsx:22-23`.

**Click handlers on `div`/`span`:**
- `ui/Avatar.jsx:54` (the dead `editable` overlay).
- `ui/Modal.jsx:17-18`: backdrop click-to-close, which is a mouse-only path.
- Everything else uses `<button>` or `<Link>`. ProductCard deliberately uses a real `<button>`, and a test checks it (`a11yAndRtl.test.jsx:23`).

**Heading levels:**
- The footer uses `<h4>` (`Footer.jsx:30, 51, 66`) with no h2 or h3 before it.
- `SellerBannerCard.jsx:30` and `FriendListItem.jsx:32` put an `<h3>` inside a `<button>`, which is not valid phrasing content.
- A public-profile error (`Profile/index.jsx:53-60`) renders no `<h1>`.

**Keyboard:**
- `Modal` has no Escape handler, no focus trap, and does not move focus into the dialog or restore it on close.
- `LanguageSwitcher` closes only on an outside `mousedown` (`LanguageSwitcher.jsx:27-33`): no Escape, no `aria-expanded`.
- **Adding product photos is not keyboard-operable.** The file `<input>` has `className="hidden"` inside a `<label>` (`ProductImageUploader.jsx:44-53`). `display:none` inputs and labels are not focusable. (The avatar picker uses a real Button that calls `.click()`, so it works.)

**Focus styles removed:** `outline-none` on `ui/FormField.jsx:36`, `ui/Select.jsx:25`, `ui/Textarea.jsx:20`, `ProductSearch.jsx:53, 62` and `ProductCard.jsx:56`.
- ProductCard replaces it with `focus-visible:ring-2`.
- The inputs replace it only with a border-colour change (`focus:border-primary-600`).
- Buttons keep the browser default outline.

**Contrast (computed):** `text-slate-400` / `text-neutral-400` (`#94a3b8`) on white is about **2.6:1**, below the WCAG AA minimum of 4.5:1. It is used for helper text (`FormField.jsx:60`), the logout icon (`Header.jsx:64`), the campus subtitle (`MarketplaceFilters.jsx:49`), `@username` (`FriendListItem.jsx:36`) and the photo count (`ProductImageUploader.jsx:17`).

**Chrome console:** `[DOM] Input elements should have autocomplete attributes (suggested: "current-password")` on `/signin` and `/signup`.

## A12. Performance and correctness

- **Bundle:** one 1,076.56 kB JS chunk, served uncompressed with no cache headers (A1). About 58% of it is the unused lucide icon map (`MarketplaceFilters.jsx:3`).
- **Images:**
  - Uploads are served as uploaded, up to 5 MB each. There are no thumbnails, `srcset`, `loading="lazy"`, `width` or `height`.
  - A product card shows a 5 MB original in a `h-44` box (`ProductCard.jsx:18-25`).
  - The static images are small SVGs: hero 11.9 kB, logos about 8 kB.
- **Keys:**
  - `ProductImageGallery.jsx:36` uses `key={idx}`, on a static per-product list, so the risk is low.
  - All other lists use stable ids: `product.id`, `friend.id`, `cat.id`, `lang.code`, `img.id`.
- **Render-body work:** small only. `JSON.stringify(filters)` (`useListings.js:14`), mapping categories (`useMemo`, `MarketplaceFilters.jsx:23`), the option arrays rebuilt per render.
- **Re-render loops:** none found. The ProductSearch timer restart is described in A5.
- **Full page reload after "Publish listing"** (`useAddProductForm.js:141-143`). It throws away SPA state and refetches everything.
- **Race:** `useListings` has no abort. Typing quickly, or quick page changes, can let an older response overwrite a newer one.
- **`dangerouslySetInnerHTML`:** **none** in `src/`. The only `innerHTML` is in a test (`src/__tests__/gdprAndUpload.test.jsx:129`). No `eval`.
  - All server data (titles, descriptions, names, bios) is rendered as React text, so it is escaped.
  - Image `src` values come from the server (`/uploads/...`). React does not sanitise `src`, but these are image URLs written by multer, not user-typed.
  - `escapeValue: false` in i18n is safe because no translation is injected as HTML.

## A13. Console

The method:
- I served the production build with `vite preview`, proxying `/api` to the live backend.
- I opened each route in **headless Google Chrome 158** with a fresh profile and `--disable-extensions`, so **there are no extension messages at all**.
- I captured the console through `--enable-logging=stderr`.
- I was logged out for all routes.

| Route | Console output | What rendered (first `<h1>`) |
|---|---|---|
| `/` | none | "Buy, Sell & Trade Across Your Campuses with Ease" |
| `/?campus=Rabat&sort=price_asc` | none | same |
| `/profile` | `[DOM] Input elements should have autocomplete attributes (suggested: "current-password")` (after redirect to `/signin`) | "Welcome Back" |
| `/profile/<real uuid>` | none | "test test" |
| `/profile/not-a-uuid` | none captured | no h1. Body: "Please check your input data." (backend 400 VALIDATION_ERROR) |
| `/friends` | same autocomplete message | "Welcome Back" (redirected) |
| `/signin` | autocomplete message | "Welcome Back" |
| `/signup` | autocomplete message | "Create Account" |
| `/privacypolicy` | none | "Privacy Policy" |
| `/termsofservice` | none | "Terms of Service" |
| `/status` | none | "System Status" |
| `/does-not-exist` | none | marketplace (catch-all redirect) |
| `/?lng=ar` | none | `<html lang="ar" dir="rtl">` |

All messages come from Chrome's DOM linter about the app's password inputs, not from app code. There are no React warnings because this is a production build; StrictMode warnings appear only in dev. The capture limits are listed in UNVERIFIED.

## A14. Dependencies

**Unused packages:** none. Every package in `dependencies` is imported:
- `react`, `react-dom`, `react-router-dom`, `axios`, `i18next`, `react-i18next`, `i18next-browser-languagedetector`, `lucide-react` from `src/`;
- `tailwindcss` via `@import "tailwindcss"`;
- `@tailwindcss/vite` from the Vite config. It belongs in `devDependencies`.

**`npm outdated`** (clean install of the lockfile):

```
Package                           Current   Wanted   Latest
@eslint/js                         9.39.5   9.39.5   10.0.1
@tailwindcss/vite                   4.3.3    4.3.5    4.3.5
@vitejs/plugin-react                5.2.0    5.2.0    6.3.1
eslint                             9.39.5   9.39.5  10.16.0
eslint-plugin-react-hooks           5.2.0    5.2.0    7.1.1
globals                           15.15.0  15.15.0  17.15.0
i18next                            26.4.2   26.7.2  27.2.11
i18next-browser-languagedetector    8.2.1    8.3.1    8.3.1
jsdom                              25.0.1   25.0.1   29.1.1
lucide-react                       1.48.0   1.89.0   1.89.0
react                              18.3.1   18.3.1   19.3.1
react-dom                          18.3.1   18.3.1   19.3.1
react-i18next                     17.0.16  17.1.13   18.0.3
tailwindcss                         4.3.3    4.3.5    4.3.5
vite                                7.3.8    7.3.8    8.4.2
vitest                             4.1.12   4.1.12    5.1.2
```

`npm ci` also printed `npm warn deprecated eslint@9.39.5: This version is no longer supported.`

**`npm audit`:**

```
ws  8.0.0 - 8.22.2
Severity: high
ws: Memory exhaustion DoS via unbounded automatic pong responses - https://github.com/advisories/GHSA-37g9-w4hg-h9qr
1 high severity vulnerability
```

`npm ls ws` shows `jsdom@25.0.1 → ws@8.21.3`. This is **dev-only** (the test environment) and is not in the shipped bundle.

---

# PART B — Findings

## B1. Ranked findings

| # | Severity | What | File:line | Fix in one sentence |
|---|---|---|---|---|
| 1 | **Breaks a demo** | After the 1 h JWT expiry the UI still shows you as logged in and every protected action errors. There is no global 401 handling. | `src/api/client.js:33-40`, `src/context/AuthContext.jsx:51-56` | In the response interceptor, on 401 clear the session hint and `user`, then redirect to `/signin`. |
| 2 | **Breaks a demo** | Every server validation failure shows the generic "Please check your input data." without naming the field (e.g. a 2-character username, a 1-character name, a price of 0) | `src/api/client.js:17-20` | For `VALIDATION_ERROR`, show `error.message` (or map `error.details`) instead of the generic translation. |
| 3 | **Breaks a demo** | Editing your phone number appears to do nothing until a reload. `PUT /users/me` does not return `phone`, and the client merges the response into `user`. | `backend/src/controllers/user.controller.js:40-51`, `src/context/AuthContext.jsx:95` | Return `phone` from the backend, or re-fetch `/auth/me` after a successful update. |
| 4 | **Breaks a demo** | "Publish listing" does a full `window.location.reload()`, which looks like a crash or flash in an SPA demo | `src/pages/Profile/ListingCard/useAddProductForm.js:141-143` | Remove the reload: `handleSaveProduct` already prepends the new product to `myListings`. |
| 5 | **Breaks a demo** (if asked) | A buyer cannot contact a seller. The phone is not in the public profile, there is no message feature, and ProductModal offers only "View profile". | `src/components/modals/ProductModal.jsx:67-71` | Decide and say it: this is a listing board, and contact happens outside the app. |
| 6 | Wrong | Design-system module: outside `components/ui`, 150 default-palette classes against 39 token classes, and all 39 are in the two legal pages. `text-display` is never used. | see A8 | Replace `slate→neutral` and `indigo→primary` with a mechanical find-and-replace; use `text-display` for page headings. |
| 7 | Wrong | JS bundle of 1,076 kB (303 kB gzip), served uncompressed with no cache headers. Vite's size warning is silenced. | `MarketplaceFilters.jsx:3, 8`, `vite.config.js:11`, `nginx/nginx.conf` | Drop the `icons` import (all category icons are NULL), restore the default warning limit, and turn on `gzip` in nginx. |
| 8 | Wrong | Signup requires a phone number but the backend says it is optional. The privacy policy and backend disagree with the UI. | `src/pages/SignUp/useSignUpForm.js:43-47` | Make the field optional in the UI (remove the `required` check and attribute). |
| 9 | Wrong | No client-side length checks: names 2–50, username 3–30, title ≤120. Price 0 is accepted. | `useSignUpForm.js:35-55`, `utils/productForm.js:26` | Mirror the Zod rules (`minLength`/`maxLength` attributes, `price <= 0`). |
| 10 | Wrong | Marketplace shows "No content available" while loading **and** on a fetch error. `error` is ignored and there is no loading state. | `src/pages/Marketplace/index.jsx:35, 97`, `src/hooks/useListings.js` | Expose `loading` and show `error` with a retry. |
| 11 | Wrong | Listings race: no abort or ignore-stale guard | `src/hooks/useListings.js:16-38` | Use an `AbortController` (or an `isCurrent` flag) in the effect. |
| 12 | Wrong | Friend actions, request loading, and listing deletion swallow errors silently | `useFriendsData.js:25, 44-46`, `useFriendRequests.js:15, 23-25`, `useProfileData.js:31-33` | Surface the error with `FormError`, as `useFriendshipStatus` already does. |
| 13 | Wrong | On the Friends page, unfriending and re-adding marks the person as "Friend", while the backend has only a PENDING request | `src/pages/Friends/useFriendsData.js:41-42` | Set a `pending` state, not `isFriend: true`. |
| 14 | Wrong | Labels are not associated with inputs in every form except Delete Account. Many icon-only buttons have no accessible name. | `ui/FormField.jsx:23`, `ui/Select.jsx:15`, `ui/Textarea.jsx:13`, A11 table | Generate an id with `useId()` in FormField, Select and Textarea; add `aria-label` to icon buttons. |
| 15 | Wrong | Modals: no Escape key, no focus management; product photos cannot be added with the keyboard | `ui/Modal.jsx`, `ProductImageUploader.jsx:44-53` | Add an Escape listener plus initial focus; use a Button that calls `inputRef.click()`, as the avatar picker does. |
| 16 | Wrong | Prices are hardcoded as `$` with `toFixed(2)`, so they are not localised in fr/ar and the currency is wrong for Morocco | `ProductCard.jsx:11-14`, `ProductModal.jsx:50-53` | Use `Intl.NumberFormat(i18n.language, {style:'currency', currency:'MAD'})`. |
| 17 | Wrong | README says RTL "uses logical properties (`ps-*`, `pe-*`)". The code uses physical utilities plus 34 `rtl:` overrides, and logical utilities only 14 times. | `README.md:44, 333` | Either convert the 18 lines to logical utilities or correct the README sentence. |
| 18 | Wrong | No `browserslist` or explicit target. The "supported browsers" claim has no config behind it and was tested in one browser in this audit. | `vite.config.js` | Set `build.target` (or a browserslist) to Tailwind v4's floor and actually run Firefox. |
| 19 | Untidy | Local `frontend/node_modules` is out of sync (axios missing, Vite 5). `npm run dev` from this checkout would probably fail. | `frontend/node_modules` | Run `npm ci` in `frontend/`. |
| 20 | Untidy | Dead code: empty `ConfirmDelete/index.jsx`, `components/product/index.js`, `ProductSearchSort`, unused avatar utilities with a false comment, Avatar `editable`, `type:'ITEM'`, unused `useListings` returns | A2 table | Delete them. |
| 21 | Untidy | Own profile always shows the green "online" dot | `ProfileHeaderCard.jsx:25` | Use `profileUser.isOnline`, or hide the dot on your own profile. |
| 22 | Untidy | Deleting a listing asks for no confirmation | `ProductCard.jsx:66-79`, `useProfileData.js:26-34` | Add a confirm modal. |
| 23 | Untidy | Footer: `<h4>` without parent headings; "Items" and "Services" both link to `/`; the newsletter column is a "coming soon" placeholder | `Footer.jsx:30-75` | Use `<h2>` styled small; remove the placeholder links. |
| 24 | Untidy | Contrast of `slate-400` on white is about 2.6:1 | A11 list | Use `neutral-500` (#64748b) or darker for text. |
| 25 | Untidy | `outline-none` on inputs; focus is shown only as a border colour change | `ui/FormField.jsx:36`, `ui/Select.jsx:25`, `ui/Textarea.jsx:20`, `ProductSearch.jsx:53, 62` | Add `focus-visible:ring-2 ring-primary-600`. |
| 26 | Untidy | `key={idx}` on the gallery thumbnails | `ProductImageGallery.jsx:36` | Use the image URL as key. |
| 27 | Untidy | `ws` high-severity advisory (dev-only, via jsdom); eslint 9 deprecated | A14 | Update jsdom when convenient; it does not ship to users. |
| 28 | Untidy | `@tailwindcss/vite` is in `dependencies` | `frontend/package.json` | Move it to `devDependencies`. |

## B2. Where frontend and backend disagree

1. **Phone:** required in the UI (`useSignUpForm.js:43-47`, `SignUp/index.jsx:87`); optional in Zod (`backend/src/validators/auth.validator.js:5-9`).
2. **Name and username lengths:** not checked in the UI; 2–50 and 3–30 in Zod (`auth.validator.js:18-34`).
3. **Price:** the UI accepts `0` (`utils/productForm.js:26`); Zod requires `.positive()` (`product.validator.js`, `postProductSchema.price`).
4. **Title:** no maximum in the UI; 120 in Zod.
5. **`avatarUrl` at registration:** the UI sends `''` (`useSignUpForm.js:67`); the schema does not contain it, so it is stripped. The comment at `utils/avatar.js:24-26` says the backend requires a URL, which is false.
6. **Error shape.** The backend sends `{success:false, message, error:{code, message, details?}}` (`middleware/validate.js`, `middleware/errorHandler.js`). The UI uses only `error.code`, falling back to `error.message`. For `VALIDATION_ERROR` the specific message and `details` are dropped. 401s are handled only at bootstrap.
7. **Update-profile response:** `PUT /users/me` returns id, username, firstName, lastName, bio, campus, avatarUrl, isOnline. It omits `phone` and `email`. The UI merges it into `user`, so the phone goes stale.
8. **Login response versus `/auth/me`:** login returns no `bio` or `products`, so the UI makes a second request after every login and register (`AuthContext.jsx:60-73`).
9. **Campus casing:**
   - the UI uses `'Rabat'`, `'Khouribga'`, … (`constants/campuses.js`);
   - the backend enum is `RABAT`, …;
   - the UI uppercases in `productForm.js:9` and `useEditProfileForm.js:32, 44, 95`, and the backend uppercases the query (`getProductSchema`).
   It works, but there are two conventions.
10. **Sort:** the UI uses `''`, `price_asc`, `price_desc` and omits `''`. The backend enum is `"Default"`, `price_asc`, `price_desc`, with `"Default"` as the default. Consistent, because the UI never sends `''`.
11. **Price type:** the backend converts Prisma Decimal to Number in `product.service.js:60, 91` and `auth.service.js:72`. `usePublicProfile.js:51` converts again on the client. I did not check whether the public-profile service converts.
12. **Bio:** the backend accepts `bio` (≤250) and returns it from `/auth/me`; the UI neither edits nor displays it.
13. **`seller.lastSeenAt`:** sent raw by `GET /products`; the UI uses only `isOnline`. The extra data goes out for no purpose.

---

# PART C — The speech (mlaidi, first person, about 7 minutes)

### 1. What I built

I built the whole browser side of CampusCart. It's a single-page app in React 18, built with Vite and styled with Tailwind 4.

There are eight screens:
- the marketplace, with search, campus and category filters, price sort and pagination;
- sign in and sign up;
- your own profile, where you edit your details, add or delete listings, export your data or delete your account;
- other people's public profiles, with a friend button;
- a friends page with incoming requests;
- the privacy policy and terms;
- a status page.

Everything is translated into English, French and Arabic, and Arabic flips the whole layout right-to-left.

The frontend never talks to the database. It only calls our Express API under `/api`, on the same origin, behind nginx.

### 2. The architecture

`main.jsx` mounts `App`. `App` wraps everything in `AuthProvider`, then `BrowserRouter`. There is one layout route, Header, the page, then Footer, and every page renders inside it.

Each page is a folder.
- The page component stays thin.
- The logic sits in a hook next to it. For example, `Profile/index.jsx` gets its data from `useProfileData`, and the edit form's logic is in `useEditProfileForm`.
- Reusable pieces sit in `components/ui`: Button, Card, Modal, FormField, Select, Badge, FilterPill, Pagination and the rest. Fourteen components.

Global state is deliberately small. There is one context, `AuthContext`, which holds the signed-in user and the login, logout and profile functions. Everything else is local state in a hook.

The marketplace filters don't even live in React state: they live in the URL, through `useSearchParams`. So a filtered search is a link you can share, and the back button works.

Data comes in through one axios instance in `api/client.js`.
- `withCredentials` is on, so the browser sends the session cookie.
- Its response interceptor unwraps the body and turns backend error codes into translated messages.

The session itself is an HttpOnly cookie. My JavaScript cannot read the token, and that's the point. I only keep a `'1'` flag in localStorage, so a visitor who never logged in doesn't fire a useless request on every load.

### 3. The scored modules

**The framework.** React gives me components and one-way data flow, and the router gives me client-side navigation without page reloads. nginx falls back to `index.html`, so deep links and refresh work.

The decision I'd defend hardest is filters in the URL rather than state. The trade-off: I have no route-level code splitting, so the whole app ships as one file.

**The design system.** I defined tokens in Tailwind's `@theme` block in `App.css`:
- primary, neutral, success, danger and warning colours;
- four text sizes: display, title, body and caption.

Then I built the `ui` components on those tokens only. Inside `components/ui` there are 87 token classes and zero raw palette colours. Icons go through one helper, `getIconStyle`, with fixed sizes and tones.

I'll be honest about the limit. The pages themselves mostly still use Tailwind's default `slate` and `indigo` classes. They're the same hex values as my neutral and primary tokens, so it looks consistent, but it bypasses the tokens. The legal pages are fully on tokens. The rest is the next refactor.

The decision I'd defend: components own their variants, so a page says `variant="primary"` and never picks a colour. The trade-off: no spacing tokens, so spacing is Tailwind's default scale.

**Multiple languages and RTL.** i18next with three locale files of 318 keys each, and the same keys in all three; I checked.
- A language switch doesn't reload anything. i18next fires an event, and every component using `useTranslation` re-renders.
- The choice is saved in localStorage, and `?lng=ar` also works.
- Backend error codes are translated too, through `errors.<CODE>`.
- For Arabic, `i18n.js` sets `dir="rtl"` and `lang="ar"` on the html element.

The decision I'd defend: direction is set once, on the root, so normal flex and grid layouts mirror for free. The trade-off: where I used left or right utilities, I paired each with an `rtl:` override. There are 18 of those lines, and none is left unmirrored, but logical properties like `ms-` and `ps-` would have been cleaner. That's the honest version.

**Browser support.** The build has no browserslist, so it uses Vite 7's default target: Chrome and Edge 107, Firefox 104, Safari 16. Tailwind 4's CSS needs fairly recent browsers too, so this is an evergreen-browsers app by design. No polyfills, no Internet Explorer.

The decision I'd defend: modern CSS in exchange for a much smaller stylesheet, 7 kB gzipped. The trade-off: older Safari versions get a degraded look.

### 4. One thing that went wrong

Product image upload, on the 10th of November.

My first version sent the form and the images as `FormData`. Then I switched to base64 images inside one JSON body. The commit says it was to match the backend's JSON size limit. It felt simpler: one request, one JSON object.

The same day, I went back to `FormData`. Base64 makes files about a third bigger, the backend has to decode them, and you're fighting body-size limits instead of letting multer do its job.

So in `cb2cc52` I sent real files as multipart, and added `onError` fallbacks so a broken image shows an icon instead of a broken-image box.

That's still how it works today. Validation in `utils/upload.js` matches the backend exactly: JPEG, PNG or WebP, 5 megabytes, six photos. The lesson: send files as files.

### 5. What is still wrong

I'd rather say this before you find it.
- **Expired sessions.** There's no global 401 handling. After the one-hour token expires, the UI still looks logged in until you refresh.
- **Validation messages.** They come back generic, "Please check your input data.", instead of naming the field, and a few client checks are looser than the backend's. The phone is required in my form but optional on the server.
- **Bundle size.** The bundle is a megabyte, because I import lucide's full icon map for category icons that are all empty. Removing that one import halves it. nginx also doesn't gzip it.
- **Listing reload.** Adding a listing reloads the page.
- **Accessibility.** Most form labels aren't wired to their inputs, several icon buttons have no accessible name, and modals don't close on Escape.

All of these are small, local fixes. None of them is architectural.

---

## Demo script (4 minutes)

Before starting:
- Run `make up` (or `make install`) and have a test account ready.
- Open `https://localhost:8443` in **Chrome**, and accept the certificate beforehand.
- Have **Firefox** open on the same URL in a second window.
- **Do not** demo: adding a listing (it reloads the page), editing the phone number (it shows the stale value), or sign-up with a short username (generic error).

| Time | Click path | Proves |
|---|---|---|
| 0:00 | Land on `/`. Point at the hero, the filter cards and the product grid. | framework, design system (Card, FilterPill, Badge, Button) |
| 0:20 | Type in search and wait. Point at the URL gaining `?search=`. Click the **Rabat** campus pill, choose **Price: low to high**, then the next page. The URL updates each time, with no reload. Press **Back** to show the history works. | framework (client routing, URL as state), advanced search UI |
| 0:50 | Click a product card to open the modal. Click **View profile** to reach `/profile/<id>`, the public profile. | components, routing with params |
| 1:10 | **Language switcher, then العربية.** Pause three seconds. The whole layout mirrors: the search icon moves right, the pagination arrows flip, the back arrow flips, all text is Arabic. Then switch to **Français**, then **English**. | i18n + RTL module, in one beat |
| 1:40 | Press **F5** on a deep link such as `/profile/<id>`. It reloads correctly. | SPA fallback (nginx `try_files`) |
| 1:55 | **Sign in**, which lands on `/profile`. Point at the header avatar and the Friends link appearing. | auth flow, AuthContext |
| 2:15 | **Edit profile**: change your first name and save; it updates instantly. Optionally upload an avatar. | forms, design system (Modal, FormField, Select) |
| 2:45 | **Settings (gear), then Download my data.** A JSON file downloads. Do not run the delete flow. | GDPR UI |
| 3:05 | Go to `/friends` to show friends and requests. | protected route |
| 3:20 | Switch to the **Firefox** window and repeat a filter click and the Arabic switch. | browser support |
| 3:40 | Open `/status`. Then, in the editor, show the `@theme` block in `src/App.css` and `components/ui/Button.jsx` variants. | status page; design-system source |

---

# PART D — Question bank (answers in mlaidi's voice)

### React fundamentals

- **What is a component?** A function that takes props and returns JSX describing UI. `ProductCard` takes a `product` and `onSelect` and returns the card.
- **State vs props?** Props come from the parent and are read-only. State is owned by the component and changes over time. `ProductSearch` gets `searchValue` as a prop and keeps its own `term` state for typing.
- **Why state and not a plain variable?** A variable resets on every render and changing it doesn't re-render. `useState` persists between renders and schedules a re-render when it is set.
- **What triggers a re-render?** Its own state changing, its parent re-rendering, or a context it reads changing. With i18next, a language change re-renders every component that uses `useTranslation`.
- **Virtual DOM and reconciliation?** React builds a tree of elements, diffs it with the previous one and applies the minimum DOM changes. It matches children by type and by `key`.
- **Keys?** They give list items a stable identity across renders. I use `product.id` and `friend.id`. **[trap] "Is index as a key always wrong?"** No. It is fine for a static list that never reorders. My gallery thumbnails use `idx` and that's low-risk. For editable or reorderable lists it breaks state.
- **`useState` with a function?** Lazy initial value. `useProfileData` does `useState(() => currentUser?.products || [])`. And `setX(prev => …)` avoids stale closures; I use it for adding images.
- **`useEffect`?** It runs after render, for side effects: fetching, subscriptions, timers. `PresenceHeartbeat` starts an interval there.
- **Dependency arrays?**
  - `[]` runs once after mount.
  - `[a, b]` runs when they change.
  - No array runs after every render.
  - **[trap] "Does `[]` mean the effect runs exactly once?"** Not in development: StrictMode mounts, unmounts and remounts to expose missing cleanup. `main.jsx` uses StrictMode.
- **Cleanup?** The function you return from the effect runs before the next run and on unmount. `PresenceHeartbeat` clears the interval, removes the listener and aborts the request. `usePublicProfile` sets `isMounted = false` so a late response is ignored.
- **Did you ever disable the exhaustive-deps rule?** Once, in `useListings.js:34`. I key the callback on `JSON.stringify(filters)` so a new object with the same values doesn't refetch. It's deliberate, but I'd rather pass the primitives.
- **Rules of Hooks?** Hooks only at the top level of a component or hook, never in conditions or loops, so React can match them by call order. **[trap] "So `Profile` returning early before hooks is fine?"** No. Look: `Profile` calls all its hooks first and only then does `if (!id && authLoading) return null`. That order is required.
- **Context, and when it's the wrong tool?** For data many components need: here, the current user. It's wrong for fast-changing data, because every consumer re-renders. That's why listings and filters are not in context.
- **Custom hooks?** Functions starting with `use` that reuse stateful logic. `useFriendshipStatus` holds the friend button's optimistic update and rollback, and it is tested in `friends.test.jsx`.
- **Controlled vs uncontrolled inputs?** All my text inputs are controlled (`value` + `onChange`). The file inputs are uncontrolled, as they must be, and are read through `e.target.files`.
- **`forwardRef`?** `Button` and `Checkbox` use it so a parent can reach the DOM node.

### JavaScript

- **`let` / `const` / `var`?** Block scope versus function scope. `const` means the binding cannot be reassigned, not that the value is immutable. I use `const` almost everywhere.
- **Closures?** A function remembers the variables of the scope it was created in. The `isMounted` flag in `useCategories` is read by the `.then` callback through a closure. **[trap]** Stale closures: `setFriends(prev => …)` reads the latest state, `setFriends(friends.map…)` might not.
- **`this`?** It's determined by how a function is called. Arrow functions don't have their own `this`. My code is all function components, so I never use `this`.
- **Event loop?** The call stack runs synchronous code. Promise callbacks go to the microtask queue and timers to the macrotask queue. My 300 ms search debounce is a `setTimeout` that is cleared and restarted on each keystroke.
- **Promises vs callbacks?** Promises chain and propagate errors. axios returns promises. **[trap] "Does a `.catch` on the promise catch errors thrown in `.then`?"** Yes, if it comes after the `.then`. That's why my `.catch` sits last.
- **`async`/`await` and errors?** `await` throws on rejection, so I wrap it in `try/catch/finally`. `finally` resets `isSubmitting` in every form.
- **Destructuring / spread?** `const { user, login } = useAuth()`; `{ ...prev, [field]: value }` in `useSignUpForm`.
- **`?.` and `??` vs `||`?**
  - `res?.data?.user` is optional chaining.
  - **[trap]** `??` only falls back on `null`/`undefined`, while `||` falls back on any falsy value, including `0` and `''`.
  - In `Status`, `status.uptime ?? '—'` correctly shows an uptime of `0`. `||` would have hidden it.
- **Modules?** ES modules: `import`/`export`, static, so they can be tree-shaken. `"type": "module"` is in `package.json`. Barrels like `components/ui/index.js` group exports.

### This SPA specifically

- **What is an SPA and what does it cost?** One HTML page; JavaScript renders every screen and swaps them without reloads. The cost is a big initial download (ours is 303 kB gzip; I know why), weaker SEO, and no content without JavaScript.
- **Client-side routing?** React Router listens to the History API. `<Link>` and `navigate()` push URLs without a request to the server.
- **Why does the server need a fallback?** On a hard refresh of `/profile/abc` the browser asks nginx for that path. No such file exists, so `try_files $uri $uri/ /index.html` serves the app, and the router reads the URL. Without it, you'd get a 404.
- **What happens on refresh?**
  - The bundle reloads and `AuthProvider` checks the localStorage hint.
  - If the hint is set it calls `/auth/me` and the cookie restores the session.
  - The filters come back from the URL.
- **The empty `#root` div?** `index.html` has only `<div id="root">`; `main.jsx` renders into it with `createRoot`. Before JavaScript runs, the page is blank.
- **What do JavaScript-disabled users see?** A blank page with the title "CampusCart". There is no `<noscript>`. **[trap] "So it's inaccessible?"** No. Screen readers run JavaScript. It's users who disable JS who are excluded.
- **SEO?** Crawlers that don't execute JS see an empty page, and the `<title>` is the same everywhere. For a campus marketplace behind login that's acceptable; for public product pages you'd want server-side rendering or pre-rendering.

### Build

- **What does Vite do?** In dev, it serves ES modules on demand with hot module replacement and proxies `/api` to nginx. In build, it uses Rollup to bundle, tree-shake, minify with esbuild and hash file names.
- **JSX compilation?** JSX is not JavaScript. `@vitejs/plugin-react` compiles `<Button/>` to `jsx(Button, …)` calls (the automatic runtime). That's why I don't need `import React` in new files; the ESLint rule `react-in-jsx-scope` is off.
- **Tree-shaking?** Rollup drops exports nobody imports. **[trap] "So unused icons are removed?"** Only when imported by name. I import lucide's whole `icons` object in `MarketplaceFilters.jsx`, so all of them ship. Removing it took the bundle from 1,076 kB to 456 kB in my test build.
- **Minification?** Renames variables and strips whitespace and comments.
- **Content hashes and caching?** `index-hK1L3M8_.js`: the hash changes when the content changes, so the file can be cached forever and a deploy busts the cache. `index.html` must not be cached long. Honest note: our nginx sends no cache headers or gzip yet.
- **Dev server vs production build?** Dev has unbundled modules, HMR, StrictMode warnings and the proxy. Production is static files only.
- **Why no Node in the final container?** `nginx/Dockerfile` is multi-stage. A `node:20-alpine` stage runs `npm ci` and `npm run build`; only `/app/dist` is copied into `nginx:alpine`. The output is just HTML, CSS and JS, so the runtime needs a web server, not Node. The image is smaller and has less attack surface.
- **Why one chunk?** I didn't use `React.lazy`. **[trap] "Why no warning about the size?"** Because `chunkSizeWarningLimit` is raised to 1500 in `vite.config.js`. I'd put the default back.

### CSS and Tailwind

- **Utility-first, and the argument against it?** Classes like `px-4 py-2` in markup: no naming, no dead CSS, styles next to markup. Against: long class strings and design drift if you bypass tokens. That drift is exactly my problem with `slate` vs `neutral`.
- **How does Tailwind remove unused classes?** It scans source files for class names and generates only those; there's no purge step in v4. **[trap]** Building class names dynamically, like `` `bg-${color}-500` ``, breaks it. My variants are full strings in maps, so they work.
- **What is a design token?** A named design decision: `--color-primary-600`. It beats a hex value because you change it once, it carries meaning ("primary", not "#4f46e5"), and Tailwind generates `bg-primary-600` and the rest from it.
- **Specificity?** IDs beat classes beat elements; on a tie, the later rule wins. Utilities are all single classes, so order in the stylesheet decides. That's why passing `className="bg-green-600"` to a Button that already has `bg-primary-600` is fragile. I do that in two places.
- **Flexbox vs grid?** Flex for one dimension (the header bar, button rows); grid for two (the product grid, `grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4`).
- **Logical vs physical properties?** `margin-left` is physical. `margin-inline-start` (Tailwind `ms-`) follows the writing direction, so it flips in RTL automatically. I used physical plus `rtl:` overrides; logical would have been better.
- **Where is your Tailwind config?** **[trap]** There isn't a `tailwind.config.js`. Tailwind 4 is configured in CSS, with `@import "tailwindcss"` and `@theme` in `App.css`, plus the `@tailwindcss/vite` plugin.

### i18n and RTL

- **How does a switch work without a reload?** `i18n.changeLanguage('ar')` swaps the active resource and emits `languageChanged`. `react-i18next` re-renders the components using `t`, and my listener in `i18n.js` sets `dir`/`lang`.
- **Where is the choice stored?** In localStorage under `i18nextLng`, the detector's default cache. Detection order: `?lng=` in the URL, then cookie, then localStorage, then the browser language.
- **What does `dir="rtl"` change?**
  - Inline direction: text alignment, flex row order, grid column order, which side `start`/`end` mean.
  - Scrollbar side.
  - The `rtl:` variants turn on.
- **[trap] What does it NOT change?** Physical properties: `left`, `margin-left`, `padding-right` stay where they are. Icon direction: arrows must be flipped by hand, which I do with `rtl:rotate-180`. Images, and number formatting.
- **What breaks in Arabic?** Anything positioned with left or right without an override. Icons that point. Mixed Latin and Arabic text such as prices and usernames (bidirectional text). Concatenated sentences where word order differs. My prices still show `$` with Latin formatting.
- **Pluralisation and interpolation?** i18next supports `t('key', { count })` with `_one`/`_other` keys (Arabic has six plural forms) and `{{name}}` interpolation. **[trap] "Do you use them?"** No. I have no count-dependent strings, and two places concatenate instead of interpolating. That's a known gap.
- **Are backend errors translated?** Yes. `getErrorMessage` maps `error.code` to `errors.<CODE>` in all three languages.
- **Are the three files complete?** 318 keys each, identical key sets. I diffed them.

### Accessibility

- **Semantic HTML?** Real `<button>` for actions, `<Link>` for navigation, `<header>/<main>/<footer>/<nav>`, `<article>` for product cards. A test makes sure the card's open and delete actions are separate buttons.
- **Labels?** FormField renders a `<label>`, but it is only linked to the input when an `id` is passed. Only the delete-account field passes one. Fix: `useId()`.
- **Alt text?** Every `<img>` has an alt; product images use the title. Gallery thumbnails use `alt=""`, which makes their buttons unnamed.
- **Keyboard order?** DOM order, no `tabIndex` hacks. Weak spots: modals don't close on Escape and don't trap focus, and the product photo picker isn't reachable by keyboard.
- **Focus?** Buttons keep the browser outline. Inputs replace it with a border colour, which is weak. Product cards have a `focus-visible` ring.
- **Contrast?** Most text is fine. My hint grey (`#94a3b8` on white) is about 2.6:1, which fails AA; it should be the 500 shade.
- **What does a screen reader do with this page?** It announces the landmarks and headings, reads buttons by their text, reads `title` for logout and settings, and reads nothing useful for the mobile menu, modal close and pagination arrows. The modal is announced as a dialog.

### Security on the client

- **XSS?** Injecting script through data that gets rendered. React escapes everything rendered as text, and I never render HTML from data.
- **Why is it called `dangerouslySetInnerHTML`?** To make bypassing React's escaping look scary and easy to grep. I use it zero times.
- **[trap] "`escapeValue: false` in i18n, isn't that XSS?"** No. React already escapes the output of `t()`. Escaping in i18next as well would show `&amp;` on screen.
- **HttpOnly cookie, and what it means for your code?** JavaScript can't read the token, so an XSS can't steal it. My code never touches the token: axios sends the cookie because of `withCredentials`. I know I'm logged in from `/auth/me`, not by reading a token.
- **What must never go in localStorage?** Tokens, passwords, personal data. Any script on the page can read it. I store only `'1'` and the language code.
- **CSRF?** A malicious site making your browser send a request with your cookie. The cookie is `SameSite=Strict`, so cross-site requests don't carry it, and the API is same-origin.
- **[trap] "So you need no CSRF token?"** With `SameSite=Strict` and a same-origin API, a classic cross-site form post doesn't carry the cookie. A CSRF token would be defence in depth.
- **Client-side route guards are security?** No. They're UX. The backend's `verifyToken` is the real check.

### Integration

- **How does the frontend talk to the API?** One axios instance: base URL `${origin}/api`, `withCredentials: true`, and an interceptor that unwraps `{success, data}` and translates errors.
- **Why same-origin, and what does it avoid?** nginx serves the app and proxies `/api` and `/uploads` on the same host and port. No CORS preflights or CORS configuration, and `SameSite=Strict` cookies just work. In dev, Vite's proxy recreates that.
- **What happens on a 500?** The backend's error handler sends `INTERNAL_SERVER_ERROR` with a safe message. My mapping shows the translated "unexpected server error" inline in the form or panel.
- **On a 401?** At start-up it clears my session hint. **[trap] "And mid-session?"** There's no global handler, so an expired token shows an error message on the action but doesn't log you out. That's on my fix list.
- **On a timeout?** axios has no timeout configured, so a hung request just keeps the spinner. A network failure without a response shows `errors.networkError`.
- **How do errors reach the user?** Through `FormError` near the action that failed. Exceptions: the marketplace and friends list swallow errors and show empty states. I know.
- **How do uploads work?** `FormData` with real files: `images` for products, `avatar` for the profile. The browser sets the multipart boundary. Limits match multer: JPEG/PNG/WebP, 5 MB, 6 files.
- **What does presence do?** `PresenceHeartbeat` POSTs `/auth/heartbeat` every 30 s and when the tab becomes visible again. The backend says online if seen within 64 s.

### Judgement

- **Why React and not vanilla JS?** Declarative UI from state, reusable components, and an ecosystem (router, i18next bindings) that saved weeks. With vanilla JS, keeping the DOM in sync with the filters, the auth state and three languages by hand would have been the whole project.
- **Why Tailwind?** Fast to build with, no CSS naming fights between four people, and tokens in `@theme` give a single source for the palette. The weak point is discipline: I didn't always use the tokens.
- **Why no state library (Redux, Zustand)?** There's one global thing, the user, and context covers it. Filters live in the URL; server data lives in hooks. A library would be ceremony. **[trap] "Would React Query have helped?"** Yes: caching, abort, loading and error states, and stale-response handling are exactly my weak spots in `useListings` and the friends hooks.
- **What would you do differently?**
  - Logical CSS properties from day one.
  - Tokens everywhere, not just in `ui/`.
  - A global 401 handler.
  - `useId` in form fields.
  - Route-level `lazy()`.
  - No dynamic icon import.
- **What would you build next?** A way for buyers to contact sellers. Image thumbnails. Bio editing (the backend already supports it). Proper loading skeletons. A confirm step on delete.

---

# UNVERIFIED

1. **Tailwind v4 browser floor.** "Safari 16.4, Chrome 111, Firefox 128" is Tailwind's published requirement as I remember it. I did not read it from a file in this repo or in `node_modules`. What I did verify is that the built CSS uses `@property`, `oklch()`, `color-mix()` (in `@supports` blocks) and `@layer`.
2. **Browsers actually tested.** Only headless Google Chrome 158. Firefox and Brave are installed but I did not run them; Safari and Edge were not tested. `readme_team.md:38` claims "Chrome, Firefox, Brave tested", which I cannot confirm.
3. **Console capture coverage.**
   - `--enable-logging=stderr` reliably captured Chrome's DOM linter messages, but it may not capture network errors ("Failed to load resource"): `/profile/not-a-uuid` got a 400, yet no such line appeared.
   - Logged-in screens (own profile, friends, modals, settings) were not loaded in the browser.
   - Arabic was rendered only for `/` via `?lng=ar`.
4. **JWT-expiry behaviour** (finding B1 #1) is reasoned from code: no 401 handler, and a session cookie around a 1 h JWT. I did not observe it by waiting an hour.
5. **Screen-reader behaviour** in Part D is reasoned from markup, not tested with NVDA or VoiceOver.
6. **Contrast** was computed only for `#94a3b8` on white (about 2.57:1). Other pairs, such as the footer's `gray-500` on `gray-900`, were not computed.
7. **Mobile layout** (MobileNavDrawer, small breakpoints) was not inspected visually.
8. **Account deletion end to end** was not run, because it would send email and delete data.
9. **Public-profile price type.** `usePublicProfile.js:51` converts prices defensively. I did not check whether `backend/src/services/user.service.js` already converts the Decimal.
10. **`npm run dev` failing locally** (finding B1 #19) is inferred from the missing `axios` in `frontend/node_modules`. I did not run it.
11. **Authorship.**
    - `git log` shows 61 + 8 commits to `frontend/src` by `mlaidi` / `Mohammed Laidi`, and also commits by Salah (11), `the_worst` (10, including the Status page `8e5231d`), and Yelbara / yael-bar (11, chat code that has since been removed).
    - `window.location.reload()` was introduced by Salah in `aa05691`, not by mlaidi.
    - The speech says "I built the whole browser side". mlaidi should adjust that if the examiners ask about the Status page or the GDPR refresh.
12. **The image-upload story** (Part C §4) is reconstructed from commit messages and diffs of `43c60bb`, `66c3b10`, `32c5f1f`, `ddbefcb` and `cb2cc52`, all on 2026-11-10. The *reasons* (base64 size and decoding) are the standard argument, not something written in the commits.
13. **Documentation that disagrees with the code:**
    - `README.md:44`: "layout spacing uses logical properties (`ps-*`, `pe-*`)". False: `ps-6` is used 13 times (legal-page lists only), `pe-*` 0 times. RTL relies on 34 `rtl:` overrides.
    - `README.md:333`: "Arabic layout mirroring is handled with logical properties". Same problem.
    - `readme_team.md:31`: "React 18 / Vite 5". The lockfile says Vite 7.3.8.
    - `readme_team.md:42` asks to remove `dir="ltr"` on PrivacyPolicy and TermsOfService. Neither file has a `dir` attribute now; it is already done.
    - `readme_team.md:14` and the README team table say "14 reusable UI components". Correct: there are 14 components in `components/ui/`, plus the `getIconStyle` helper.
    - `docs/project-inventory.md` (my earlier document) cites the locale files as `frontend/src/i18n/*.json`. **The real path is `frontend/src/translate/*.json`.** It also says GDPR deletion tokens reach the nginx logs. Commit `6d6292e` added `location = /api/gdpr/confirm-delete { access_log off; … }` (`nginx/nginx.conf:49-53`), so that exact path is no longer logged.
    - `src/utils/avatar.js:24-26` says the backend requires a URL `avatarUrl`. It does not.
14. **`Inter` font.** `--font-sans: 'Inter'` is declared but never loaded; the font actually shown depends on whether the user's system has Inter installed.
15. **Bundle-size experiment.** The 455.61 kB figure came from a scratch copy with only the `icons` import replaced by an empty object. That build's CSS came out slightly larger (39.36 kB against 36.58 kB), and I did not investigate why.
16. **`ws` advisory reachability.** `ws` is only under `jsdom` (tests). I did not check whether any dev-server path uses it.
17. **Node version.** I built with Node 22.19.0; the Docker build uses `node:20-alpine`. The output hashes match what the live nginx serves, so the difference did not matter here.

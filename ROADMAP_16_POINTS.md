# CampusCart — Roadmap to 16 points

Baseline: `main` at commit `f1b3af3` (2026-12-06), checked against subject v21.2.
2FA was removed on 2026-12-06 and is **not** part of this plan.

## Where we stand

| | Points |
|---|---:|
| Validated today | **10** |
| Required by the subject | **14** |
| Target (14 + 2 buffer) | **16** |

The subject (IV, p.11): *"Only fully functional and properly implemented modules will be counted. Non-functional or incomplete modules = 0 points."* A module counts only when **every bullet** is met **and** the flow works in the browser.

### Validated (10)

| Module | Type | Pts | Owner |
|---|---|---:|---|
| Framework for frontend and backend | Major | 2 | Abdelali, Salah, Mohammed |
| Standard user management and authentication | Major | 2 | Abdelali, Mohammed |
| ORM | Minor | 1 | Salah |
| Advanced search | Minor | 1 | Salah, Mohammed |
| Monitoring with Prometheus and Grafana | Major | 2 | Abdelilah |
| ELK log management | Major | 2 | Abdelilah |

### Path to 16

| # | Task | Module | Pts | Total after | Owner | Effort |
|---:|---|---|---:|---:|---|---|
| 1 | Fix the status page regression | Health/status/backups/DR (Minor) | +1 | 11 | Abdelilah | 5 min |
| 2 | Run and record the full GDPR flow | GDPR compliance (Minor) | +1 | 12 | Salah, Mohammed | 30 min |
| 3 | Re-test every feature in Firefox and Edge | Additional browsers (Minor) | +1 | 13 | Whole team | 2–3 h |
| 4 | Turn the UI kit into a documented design system | Custom design system (Minor) | +1 | **14** | Mohammed | 3–4 h |
| 5 | Make all user-facing text translatable | Multiple languages (Minor) | +1 | 15 | Mohammed, Salah | ~1 day |
| 6 | Finish RTL mirroring | RTL support (Minor) | +1 | **16** | Mohammed | ~½ day |

Tasks 1–3 cost under half a day and must be done first. Task 4 is what gets us to 14. Tasks 5–6 are the buffer: if any one module is rejected on the day, we still have 14.

---

## Task 1 — Status page regression (Abdelilah) → 11

**Problem.** `frontend/src/pages/Status/index.jsx:12-14` uses axios. Axios rejects every non-2xx response, and the `.catch` replaces the state with `{}`. When the database is down, `/api/status` correctly answers `503 {backend: "up", database: "down"}`, but the page shows **backend down, database down, overall down**. This is the exact bug fixed on 2026-12-04, back again.

**Fix.**
```js
api.get('/status')
  .then(setStatus)
  .catch((err) => setStatus(err.response?.data ?? {}));
```
`err.response` survives the interceptor in `frontend/src/api/client.js`.

**Done when** all three hold:
- Normal: `/status` shows overall `ok`, backend `up`, database `up`.
- `docker compose stop db`: within 5 s it shows overall `degraded`, backend `up`, database `down`.
- `docker compose start db`: back to `ok`.

Also add a frontend test for the 503 case, so it cannot regress a third time.

---

## Task 2 — GDPR end-to-end (Salah, Mohammed) → 12

The code already meets all four subject bullets (IV.8):

| Subject bullet | Where |
|---|---|
| Allow users to request their data | Account Settings → Download (`SettingsModal.jsx:23` → `GET /api/gdpr/export`) |
| Data deletion with confirmation | Password modal → `DELETE /api/gdpr` → 15-min email link → confirmation page → `POST /api/gdpr/confirm-delete` |
| Export user data in a readable format | Pretty-printed JSON download (`utils/downloadJson.js`) |
| Confirmation emails for data operations | Export, deletion link and deletion done (`gdpr.service.js:15,42,75`) |

**What is missing: nobody has run it in a browser.**

1. Point `backend/.env` at Mailpit, as `backend/.env.example` does: `SMTP_HOST=mailpit`, `SMTP_PORT=1025`, empty `SMTP_PASS`. On the laptop it currently points at `smtp.gmail.com`.
2. Rebuild: `make install`. The running backend predates today's commits.
3. Create a test account and add a listing with an image.
4. Settings → **Download my data**: the JSON downloads, and an "Exporting Data" email appears in Mailpit (`http://127.0.0.1:8025`).
5. Settings → **Delete account**: wrong password is rejected; the correct password shows the "email sent" message.
6. Open the link from the email → confirm → "Account successfully deleted", plus a second email.
7. Check: login fails; the listing and its image are gone; `/uploads/...` for that image returns 404.

**Done when** steps 4–7 pass. Record them (screenshots or a short video) for the defence.

**Nice to have.** The confirmation page is unstyled English HTML from the backend (`gdpr.controller.js:43-61`). It works, but Task 5 will have to handle it anyway: see the note there.

---

## Task 3 — Additional browsers (whole team) → 13

Subject (IV.2):
- Full compatibility with at least 2 additional browsers.
- Test and fix **all** features in each browser.
- Document any browser-specific limitations.
- Consistent UI/UX across all supported browsers.

**Problems with the current matrix:**
- It dates from 2026-11-29, before the 2026-12-06 refactor (114 frontend files changed).
- It skipped uploads, friends and GDPR.
- It used Brave, a Chromium browser, which an evaluator can reject as "the same as Chrome".

**Plan.** Use **Firefox + Edge** (Safari if anyone has a Mac). Run every row below in each browser **through `https://localhost:8443`**, not an HTTP bridge.

| Feature | Chrome | Firefox | Edge |
|---|:-:|:-:|:-:|
| Sign up, log in, log out | | | |
| Edit profile, upload/replace/remove avatar | | | |
| Public profile, online dot | | | |
| Send / accept / decline / cancel / remove friend | | | |
| Marketplace search, filters, sort, pagination | | | |
| Add listing with images (valid and rejected file) | | | |
| Product modal, delete own listing | | | |
| GDPR export and deletion (Task 2 steps) | | | |
| Language switch EN/FR/AR, Arabic RTL | | | |
| `/status`, Privacy, Terms | | | |
| 390 px mobile width, no horizontal scroll | | | |
| **Browser console: no errors or warnings** | | | |

The console row also covers a **mandatory** requirement (III.2): *"No warnings or errors about the Javascript code should appear in the browser console."* A failure there can reject the whole project, not just this module.

**Done when** every cell passes. Replace the "Browser compatibility" section of `README.md` with this table, the browser versions, and any limitation found.

---

## Task 4 — Custom design system (Mohammed) → 14

Subject (IV.1): *"Custom-made design system with reusable components, including a proper color palette, typography, and icons (minimum: 10 reusable components)."*

| Requirement | Today | To do |
|---|---|---|
| ≥ 10 reusable components | **Met.** 14 in `frontend/src/components/ui/` (AuthCardLayout, Avatar, Badge, Button, Card, Checkbox, EmptyState, FilterPill, FormError, FormField, Modal, Pagination, Select, Textarea), all used | Nothing |
| Proper color palette | **Missing.** `App.css` `@theme` only sets the font; pages use raw Tailwind `slate-*`, `gray-*` and `indigo-*` interchangeably | Define tokens and use them |
| Typography | Partial: `--font-sans: Inter` only | Define a scale |
| Icons | Lucide React | Document it, and wrap it (see below) |

**Steps.**
1. In `frontend/src/App.css`, define the palette as tokens, for example:
   ```css
   @theme {
     --font-sans: 'Inter', sans-serif;
     --color-primary-50:  …;  --color-primary-600: …;  --color-primary-700: …;
     --color-neutral-50:  …;  --color-neutral-500: …;  --color-neutral-900: …;
     --color-success-600: …;  --color-danger-600:  …;  --color-warning-600: …;
     --text-display: …; --text-title: …; --text-body: …; --text-caption: …;
   }
   ```
2. Replace raw colors in `components/ui/*` with the tokens (`bg-primary-600`, `text-neutral-900`, …). Remove the `gray-*` / `slate-*` mix.
3. Add an `Icon` component in `components/ui/` that wraps Lucide with fixed sizes and colors. This answers "custom-made icons" better than raw Lucide imports and gives 15 components.
4. Add a **Design System** section to `README.md`: palette (token → hex → use), typography scale, icon rules, and the component list with one line each.

**Done when** the components use only tokens and the README section exists. In the defence, show `App.css` → a component → the page.

**Risk.** An evaluator may argue that Lucide is not custom. The `Icon` wrapper plus the documented rules is our answer.

---

## Task 5 — Multiple languages (Mohammed, Salah) → 15

Subject (IV.2):
- An i18n system.
- At least 3 complete translations.
- A language switcher.
- **All user-facing text must be translatable.**

**Today:**
- The i18n system and switcher work.
- `en.json`, `fr.json` and `ar.json` have the same 168 keys, and all 124 keys used in code exist.

**Gaps that fail the module:**
1. `PrivacyPolicy/index.jsx` and `TermsOfService/index.jsx` are English-only hardcoded JSX (no `t()`).
2. Backend error messages reach the UI in English. `getErrorMessage` in `frontend/src/api/client.js` returns `error.message` from the server as-is.
3. The GDPR confirmation page and the emails are English (backend).
4. Small leftovers: `SignUp/index.jsx:46,55` placeholders ("John", "Doe").

**Steps.**
1. Move both legal pages into translation keys (`legal.privacy.*`, `legal.terms.*`) in all three files. This is the bulk of the work: two long pages, two languages.
2. Errors: translate by **code**, not message. In `getErrorMessage`, return `t('errors.' + code)` when the key exists, otherwise the fallback. Add these keys in EN/FR/AR:
   `USER_NOT_FOUND, INVALID_TOKEN, INVALID_CREDENTIALS, NO_TOKEN, FORBIDDEN, REQUEST_ALREADY_PENDING, REQUEST_NOT_FOUND, PRODUCT_NOT_FOUND, CANNOT_FRIEND_SELF, USERNAME_EXISTS, EMAIL_EXISTS, INVALID_SORT, INVALID_CATEGORY, INVALID_ACTION, FRIENDSHIP_NOT_FOUND, ALREADY_FRIENDS, ALREADY_ACCEPTED, VALIDATION_ERROR, EMAIL_DELIVERY_FAILED, NOT_FOUND, CONFIGURATION_ERROR`.
   Upload errors from Multer (file too large, wrong type) need keys too.
3. GDPR confirmation page (Salah): the simplest translatable option is to make the email link open a **frontend** route (e.g. `/confirm-delete?token=…`) that renders with `t()` and POSTs to the existing API. Emails can stay English. Say so in the README if challenged, or send them in the user's language.
4. Replace the "John"/"Doe" placeholders with keys.

**Done when**, in French and Arabic:
- No English text appears anywhere in the app, including legal pages, error messages and the deletion confirmation.
- The three JSON files still have identical keys.

---

## Task 6 — RTL (Mohammed) → 16

Subject (IV.2):
- At least one RTL language.
- **Complete layout mirroring (not just text direction).**
- RTL-specific adjustments.
- Seamless LTR ↔ RTL switching.

**Today:** Arabic sets `dir="rtl"` (`i18n.js:26`), and core components have 33 `rtl:` variants.

**Gaps.** Physical classes without an RTL counterpart, for example:
- `HeroBanner.jsx:25` (`text-left`, `items-start`).
- `LegalPageLayout.jsx:6` (`pl-6`).

**Steps.**
1. Prefer logical utilities (`ps-*`, `pe-*`, `ms-*`, `me-*`, `start-*`, `end-*`, `text-start`) over `pl/pr/ml/mr/left/right/text-left`. There are 41 physical uses today; check each one.
2. Mirror directional icons (arrows, chevrons, pagination) with `rtl:rotate-180` or by swapping the icon.
3. Walk every page in Arabic: marketplace, filters, product modal, profile (own and public), friends, settings and delete modals, sign in/up, status, legal pages, header with mobile drawer, footer.
4. Switch EN → AR → EN without reloading; the layout must flip both ways.

**Done when** every page is a mirror image in Arabic. Keep screenshots for the defence. Do this **after** Task 5, so the legal pages are already translated.

---

## Before the defence (no points, but each can cost us)

| Item | Owner | Why |
|---|---|---|
| Rebuild with `make install` on the defence machine | Abdelilah | The running stack predates the latest commits |
| Fill `backend/prisma/seed.js` (users, categories, listings with images) | Salah | A fresh database is empty, and so are the demo and Grafana |
| `git rm --cached backups/campuscart-2026-12-05-213707.dump` | Abdelali | A database dump is tracked in git again |
| Remove `axois` from the root `package.json` | Abdelali | npm placeholder for a removed typosquat package |
| Clear Mailpit before the demo | Abdelilah | Old `HighHeapUsage` emails |
| Fix `HighHeapUsage` (absolute threshold) and add `DatabaseDown` (`pg_up == 0`) | Abdelilah | Evaluators will ask about the false alarms |
| Make `readme_team.md` agree with `README.md` | Abdelilah | It still says 12 validated, 391/394 keys and Vite 5, and links to missing files |
| Update the `README.md` Modules table after each task | Task owner | Only mark a module "Validated" once its "done when" passes |
| Every member can explain their part and do a small live change | Everyone | Subject VIII: a live modification may be requested |

## Fallback if a module fails

| Module | Pts | Effort | Missing |
|---|---:|---|---|
| File upload and management (Minor) | 1 | ~1 day | Accept a non-image type (e.g. PDF) with its own validation, an upload progress indicator, and a preview for that type |
| 2FA (Minor) | 1 | 1–1.5 days | Deleted. Restore the backend TOTP routes from git history (before `f23f4ab`), build the QR setup and login challenge, add tests |

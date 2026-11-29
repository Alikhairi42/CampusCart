# Moshakil li y9dro ywa9fo evaluation

Had note kayjme3 l-moshakil li y9dro y2atrou 3la najah dyal project, points, ola security. Natayej recheck: 29/11/2026. Ma tbedel hata source file f had l-check.

## Blockers mohimmin

1. **Module points: 13 listed, walakin ma kamlinch validated**
   - Subject kaytaleb 14 validated points minimum.
   - Recheck dyal frontend bayyen belli 2FA ma mconnectach m3a frontend, donc ma khas-hach tethseb daba. Advanced search ttesta b demo data w daz; GDPR ba9i partial. Score li t2eked daba howa 11, w khas tzido modules kamlin bach twslo l 14.
   - Chouf table dyal front/backend integration lt7t. Mat7sbouch module na9es b7al file upload, translation kamla, ola RTL kamel.
   - [README.md](./README.md)

2. **Nginx upstream: khatar ila backend container t3awed**
   - F check l9dim, Nginx b9a kayconnecta l-IP l9dim `172.18.0.8` w backend kan b-IP jdid; hadchi dar 502. F recheck daba, health/status/products/categories kayrj3o 200 mn HTTPS proxy, donc 502 ma b9ach kayban daba.
   - `nginx.conf` mazal fih upstream b service name static. Ila backend container t3awed w tbedel IP, momkin 502 yrje3.
   - **Owner: Abdelilah / DevOps.** Khass Nginx yresolve service DNS b tari9a dynamic ola ytreload mlli backend container kayt3awed, w ttestiw had lifecycle f demo setup.
   - [nginx/nginx.conf](./nginx/nginx.conf)

3. **HTTP redirect kaymchi l-port ghalat**
   - Request l `http://localhost:8080` kayredirecti l `https://localhost:8080`, walakin HTTPS m7ell f port `8443`. L-port 8080 ma fihch HTTPS, donc redirect ma kaywaselch l-app.
   - **Owner: Abdelilah / DevOps.** Khass redirect ymatchi HTTPS port li mconfiguri f Docker Compose.
   - [nginx/nginx.conf](./nginx/nginx.conf) · [docker-compose.yaml](./docker-compose.yaml)

4. **Chrome ma kayti9ch f HTTPS certificate**
   - Certificate li f project self-signed; Chrome 3ta `ERR_CERT_AUTHORITY_INVALID`.
   - **Owner: Abdelilah / DevOps.** Qbel evaluation, khass tari9a dyal HTTPS tkoun trusted 3nd evaluator, ola certificate ykoun wajed l-evaluation environment.
   - [nginx/certs](./nginx/certs)

## Security risk khaso ytsala7

5. **Dependency audit fih advisories**
   - Frontend: `npm audit` l9a 7 findings, menhom 2 critical f Vitest/test tooling; `--omit=dev` mazal kayban 3 findings f Vite/esbuild/source-map-js.
   - Backend: 22 findings f total, menhom 3 high mertabtin b Prisma dependencies.
   - **Owners: frontend dependency owner w Salah / backend.** Raji3o versions/advisories, update dependencies b tari9a compatible, w 3awdo tests. Hadi audit findings; ma kat3nich bo7dha belli exploit wa9e3, walakin khasskom tkouno wajdin tchre7o l-evaluator.
   - [frontend/package.json](./frontend/package.json) · [backend/package.json](./backend/package.json)

## Monitoring risk

6. **HighHeapUsage alert mazal pending**
   - F recheck, heap ratio kan 92.7% w alert wla `pending` (threshold 90% l moddat 5 d9aye9); qbel kan `firing`. Hadchi ma kay3nich bo7do belli container memory 3amra.
   - **Owner: Abdelilah / DevOps.** T2ekdo wach kayn memory issue bssa7; ila l-metric/threshold howa sabab, s7e7oh wla wjdo tafsir s7i7 9bel demo, 7it monitoring module claimed.
   - [monitoring/prometheus/alerts.yml](./monitoring/prometheus/alerts.yml)

## Test front-end m3a backend (29/11/2026)

L-browser test tdar 3la deployed frontend bundle li kayservi Nginx, m3a HTTP proxy temporaire l-Nginx HTTPS bach netjewzo self-signed certificate f browser. Vite ma bda-ch b Node 12 li f host, w container Node 20 ma l9ach Tailwind native binding. Source code ma tbedelch; accounts/files dyal test tms7o mn ba3d.

| Module | Points listed | Natija dyal test |
|---|---:|---|
| Framework | 2 | PASS: Home, marketplace, public profile, privacy, terms, status w API health/status/categories/products t7ello/rj3o b natayej. |
| Standard user management | 2 | PASS: signup b 2 test accounts, login/logout, wrong password message, profile edit, avatar upload/remove, w friend request/accept/decline/cancel/unfriend ttestaw. |
| 2FA | 1 | FAIL: backend 3ndo routes dyal setup/enable/verify/disable, walakin frontend ma fih la UI dyal code la API calls dyal 2FA. `AuthContext` kay3taber `requires2fa` success w kaykheli login ymchi l-profile bla ma ytaleb code. Ma t7sbouch had point 7ta tkemlo flow kamel. |
| ORM / Prisma | 1 | PASS: database connected; 13 demo listings kayrj3o, w create/delete dyal test listing ttestaw mn UI w DB. |
| Advanced search | 1 | PASS f UI/API: `DEMO` rj3at 13 products 3la jouj pages; `Laptop` rj3at wa7ed, campus Rabat rj3 5, category Electronics rj3at 3, sort price ascending kan s7i7, w click 3la Next 7ell page 2 b listing wa7da. |
| GDPR | 1 | PARTIAL: export API rj3 200 w UI 3ta success toast; browser automation ma qderch y2eked save dyal file. Wrong password dyal deletion rj3 401 s7i7; confirmation email/token w deletion ma ttestawch kamlin. |
| Health/status | 1 | PASS: status page f browser wrat `Overall: ok`, `Backend: up`, `Database: up`. |
| Prometheus/Grafana | 2 | PASS f scrape/service health: Prometheus targets kamlin `up`, w Grafana health rj3 200. Dashboard UI ma ttestach b login; HighHeapUsage alert mazal pending/kan firing, khas tafsir ola correction. |
| ELK | 2 | PASS: Kibana health 200, Logstash index fih 1913 logs f recheck, w Elasticsearch/Logstash/Kibana healthy. |

### Demo data w natayej dyal marketplace

- Tzadou 13 listings synthetic f PostgreSQL, kamlin kaybda title dyalhom b `DEMO -`, m3a seller synthetic `demo-seller@campuscart.invalid`. Data ma fiha la user data la credentials dyal chi wa7ed.
- Ttesta search, campus filter, category filter, sort, w pagination mn browser; results dyalhom tmatchaw m3a API.
- Data kayna ghir f PostgreSQL volume li khddam daba. Ma tzad la seed script la source code; fresh install ola delete dyal volume ma ghadi yjib had data automatiquement.
- Listings bla product photos, donc card katbayan placeholder image. Hadchi ma wa9efch search/filter/sort/pagination, walakin demo visually t9der tban a7san b images.

**Score b tari9a conservative:** 11 points t2ekdo f had test (Framework 2 + Standard user management 2 + ORM 1 + Advanced search 1 + Health/status 1 + Prometheus/Grafana 2 + ELK 2). GDPR mazal partial; 2FA ma khdemch f frontend. Ma t3tabroch 13 validated daba, w 14 mazal ma wslto liha.

## Recheck frontend kamel w gaps m3a backend (29/11/2026, 20:07-20:20 UTC)

Test tdar 3la pages w flows li mconnectin m3a routes dyal backend. Tsta3mlo jouj test accounts synthetic; product/image test tms7o w accounts tms7o mn database f l-akhir.

### Flows li dazo

- **Pages:** Home, Marketplace, public profile, Privacy Policy, Terms of Service w Status t7ello. Status UI wrat backend/database `up`.
- **Auth/profile:** signup, login/logout, wrong password, profile update w validation dyal phone (bad value rj3at message `Invalid phone number`) dazo. Avatar PNG upload w remove ttestaw, w server file t7yed m3a remove.
- **Listings:** create listing b PNG, listing/image tban f marketplace/API, product details w seller profile t7ello, w owner 9der ydelete listing; DB row w image file tms7o.
- **Friends:** request/cancel, accept, decline w remove/unfriend ttestaw bin jouj accounts. Backend state tbedel s7i7.
- **Search:** 13 demo items, query, campus/category filters, sort w pagination tmatchaw m3a backend results.
- **Language/mobile:** switch l-French w Arabic khdem; `html lang` w `dir=rtl` tbedlo. At viewport 390px ma ban ta horizontal page overflow w mobile menu khdem.
- **GDPR:** export endpoint rj3 200, response fih `Content-Disposition` w UI 3ta message dyal success. Tool ma capture-ch download file, donc save final ma t2ekedch. Delete endpoint m3a password ghalat rj3 401 expected. UI dyal delete kaysta3mel `window.prompt()`; browser test harness ma kayda3emch prompt, donc ma ttestach confirmation email/token wala deletion l-nahaiya.

### Moshakil li ba9yin mn test

1. **High - 2FA ma mconnectach.** Ma kaynach screens/forms dyal setup, verify code ola login challenge. Login kay3taber `requires2fa` success w kaymchi l-profile bla verify. Khass UI t3ayet l endpoints dyal 2FA w ma t3tabarch user logged-in 7ta ytsada9 code.
2. **Medium - unfriend ma kay7yedch row mn UI f l-wa9t.** Backend friendship t7yed, walakin friends count w row b9aw (button wlat "Add Friend") 7ta reload. Mlli DELETE ysuccess, 7yed friend mn state; ila request faila, rje3 state w bayen error.
3. **Medium - upload helper kaychiro l endpoint ma kaynach.** `apiUploadProductImage()` kayPOST l `/api/products/upload`, request rj3 404; ma l9it ta caller lih. Actual listing form kayuploadi files m3a `POST /api/products` w had tari9a ttestat w khdemat. 7yed helper l-mahmol ola zid endpoint ila bghitoh.
4. **Medium - file type UI/server ma kaytmatchawch.** UI kay9bel `image/*`, backend kay9bel ghir JPEG/PNG/WebP; GIF/SVG momkin yban selectable w yrj3 server error. Backend kaycheck MIME type, ma kaycheckich magic bytes. Wahd PNG test khdem; ma kaynch progress indicator f upload. Align `accept`/validation, verify file signatures, w zid progress ila module kayt7seb.
5. **Medium - content dyal legal pages kayw3ed b features ma l9inach f code.** Terms/Privacy kayhdro 3la Google sign-in, messages, simulated checkout, reviews w recommendations; ma kaynach front UI/backend routes li katkhddem had features. Khass t7ydo had l-claims ola timplementiw features.
6. **Low - translation partial.** Marketplace kayttranslate FR/AR, walakin Status, Privacy Policy w Terms b9aw English mlli l-language Arabic. `dir=rtl` kayt7et w page mobile ma overflowach, walakin had test ma y2ekedch full RTL mirroring f kol screens.
7. **Low - clickable product cards ma kaybanoch keyboard controls.** `ProductCard` clickable `<div>` ma 3ndoch role/tabIndex/button semantics; khass keyboard activation w accessible role.

### Mola7adat test

- Anonymous page load kaydir `GET /api/auth/me` w backend kayrj3 401; ma wa9efch page, walakin Chrome kaybayanha console error. Bad-phone test rj3 400 m3a message s7i7. Invalid UUID f `checkisfriend` rj3 400 expected.
- Frontend tests tdarou f Chrome integrated browser; ma ttestach browsers okhrin.
- `/api/health` dyal Docker w `/api/metrics` dyal Prometheus ma kaynach UI callers (usage dyalhom monitoring/deployment, machi marketplace feature).
- Test account/product/avatar tms7o. 13 demo listings w synthetic demo seller ba9yin f PostgreSQL volume, bla seed script.

**Console note:** f page dyal user li mazal ma logged-in, `/api/auth/me` 401 expected walakin kayban error f console. Test profile invalid phone w invalid UUID f checkisfriend zado 400 deliberate; browser harness ma kayda3emch `window.prompt()` li sta3mel Settings dyal account deletion.

## Browser compatibility recheck (29/11/2026)

Ttesta deployed marketplace f Chrome `157.0.8103.50` w Firefox `160.0`:

| Browser | Natija |
|---|---|
| Chrome 157.0.8103.50 | PASS f smoke test: marketplace t7ell, categories/listings banou, w click 3la Electronics bddl URL l `categoryId=2` w bano 3 listings. |
| Firefox 160.0 | PASS f smoke test: marketplace t7ell, categories/listings banou, w Electronics filter rj3 3 listings. |

Test tdar b temporary localhost HTTP bridge l-Nginx HTTPS 7it certificate self-signed; direct HTTPS f integrated browser rj3 `ERR_CERT_AUTHORITY_INVALID`. Had test kay2eked rendering w filter interaction f jouj browsers, ma kay2ekedch browser trust dyal TLS. Safari, Edge, w mobile browsers ma ttestawch.

**Deployment mismatch li khaso recheck:** deployed `/api/products` mazal kayrj3 seller `phone`, w cards kaybayanoh, 7ta ila source dyal `product.service.js` w `ProductCard.jsx` ma fihomch phone. Hadchi kaycherr belli containers/bundle li khddamin stale ola ma tbuildawch mn source l-mfixi. Rebuild/redeploy frontend w backend, w 3awd check API response w browser; ma t3tabroch public-phone fix deployed daba.

## Handoff: chno yfixi team dyal backend w chno yfixi team dyal frontend

### Backend team

1. **P1 - Qewwi validation dyal uploads f backend.**
   - `backend/src/middleware/upload.js` kay3tamed ghir 3la `file.mimetype`, li momkin yetzawwar; zid check dyal signature/content bach ymatchi JPEG, PNG, WebP. Khalli size 5MB w 6 files max w errors 400 mafhomin.
   - Frontend khaso ymatchi nafs formats, walakin validation dyal browser ma kat3ewwedch server validation.

### Frontend team

1. **P0 - 2FA login/setup/disable.**
   - Zid API helpers f `frontend/src/api/client.js` l `GET /auth/2fa/generate`, `POST /auth/2fa/enable`, `POST /auth/2fa/verify-login`, w `POST /auth/2fa/disable`.
   - F `AuthContext.jsx`, ma tdirch `setUser` w ma tnavigatech l-profile ila login response fih `requires2fa`; weri form dyal code w 3ayet l verify-login. B3d success, load `/auth/me`.
   - Zid UI dyal setup (QR + code confirmation) w disable (password + code). Ila code ghalat, weri error w khalli user logged out.
   - Done ila setup/enable, logout, login b code s7i7, code ghalat, w disable kamlin ttestaw mn browser.

2. **P1 - Friend state/errors mconnectin m3a backend.**
   - Zid helper l `GET /friends/checkisfriend/:id` f `client.js`; backend route daba kaytsenna target UUID f path.
   - F `UserProfile/index.jsx`, load friendship status mlli t7ell profile. Ma tkhallish status default `none` ila user rah friend ola request pending; frreq bin outgoing/incoming pending ila backend response kaybayan direction.
   - F send/cancel/unfriend, check `res.ok` (API helper kayrj3 failure bla ma ythrowi), rje3 state ila fail w weri message. Mlli unfriend ysuccess, 7yed row mn friend list w 7seb count mn jdid.
   - Done ila reload ma kaybdelch Friend/Request state l Add Friend, w errors ma kaykhliwch UI tban success.

3. **P1 - Upload UI matchi contract dyal backend.**
   - F `AddProductModal.jsx` w `EditProfileModal.jsx`, bddl `accept="image/*"` w validation bach y9blo ghir JPEG, PNG, WebP. Khalli backend errors ybano b message mafhoum.
   - Product images kaymchiw multipart l `POST /products` b field `images`; avatar kaymchi l `PUT /users/me` b field `avatar`. Ma t3ayetouch l `/products/upload`.
   - `apiUploadProductImage()` f `client.js` ma 3ndoch caller w kaychiro l endpoint li ma kaynach; 7ydo ila ma b9ach mohtaj.
   - Done ila unsupported type kaytrefed f UI, w PNG/JPEG/WebP upload kaykhdmo f listing/avatar. Upload progress zido ghir ila baghin t7sbo file-upload module.

4. **P2 - Khlli Privacy Policy w Terms kaywasfo l-app li kayna daba.**
   - F `pages/PrivacyPolicy` w `pages/TermsOfService`, 7yed ola 3awed kteb claims dyal Google sign-in, messages, checkout/orders, reviews, recommendations ila ma kaynach feature mconnecta f frontend/backend.
   - Done ila kol data/feature mdkoura f legal pages katmatchi routes w behavior li kaynin.

5. **P2 - Kmel translations w RTL.**
   - Status, Privacy Policy, Terms, w validation/errors li katji mn API khas-hom ybano b language selected; ma yb9ach text hardcoded English f Arabic mode.
   - Test `dir=rtl` f marketplace, profile, forms, modals w status, machi ghir `html dir`.
   - Done ila text kamel kayttranslate w layout kaytmirrora bla overflow f desktop/mobile.

6. **P2 - S7e7 GDPR UX w test download/delete.**
   - F `SettingsModal.jsx`, bddl `window.prompt()` b modal dyal password accessible; b3d delete request, gol belli confirmation email tsiftat (ma tgoulch account tm7a daba).
   - Test export bach JSON kaytdownloadi b data s7i7a, w test password ghalat/s7i7 w confirmation link. Revoke Blob URL ba3d download.

7. **P2 - Accessibility dyal product cards.**
   - F `components/product/ProductCard.jsx`, clickable `<div>` ma kayt7ellch b keyboard; sta3mel button/link semantics w khalli action dyal delete ma ytriggerich open card.
   - Done ila Tab/Enter/Space kaykhdmo w focus visible.

**Mola7ada ownership:** check-friend route backend tsla7 f had branch; frontend khaso ghir yrbet bih. 2FA endpoints kaynin f backend, w gap li t2eked howa UI/AuthContext integration. Nginx, HTTPS certificate, HTTP redirect, monitoring alerts w dependency audit ba9yin m3a owners dyalhom fo9; machi frontend handoff.

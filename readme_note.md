# Moshakil mazal y9dro y2atrou 3la project

Had note fih ghir gaps li mazal ma tssal7och ola ma tvalidawch. Recheck: 29/11/2026.

## Blockers dyal evaluation

1. **Points mazal ma kafyinch.**
   - README daba kay7seb 14 potential points, mn-hom 12 validated. Subject kaytaleb 14 validated points, donc mazal khas jouj.
   - 2FA ma mconnectach m3a frontend, w GDPR flow mazal ma tvalidach kamel; ma t7sbouch had jouj daba.
   - [README.md](./README.md)

2. **P0 - 2FA login ma kayt7eqqech f frontend.**
   - Backend 3ndo TOTP routes, walakin ma kaynach UI dyal setup w login code.
   - `AuthContext` kaydir `setUser` ila login response fih `requires2fa`, bla ma ytaleb verification code. User momkin yt3taber logged-in bla challenge.
   - Khass login challenge, setup/disable UI, w tests l-code s7i7/ghelat.

3. **GDPR flow ma tvalidach kamel.**
   - Delete confirmation/email w actual deletion ma ttestawch mn browser; Settings mazal katsta3mel `window.prompt()`.
   - Export success ma kay2ekedch b rasso belli JSON t7mel; Blob URL ma kayt-revokech.
   - Khass test end-to-end dyal export, wrong/correct password, confirmation link w delete.

## Deployment, security, monitoring

4. **HTTP-to-HTTPS redirect l-port ghalat.**
   - `http://localhost:8080` kayredirecti l `https://localhost:8080`, walakin TLS listener khddam f `8443`; redirect ma kaywaselch l-app.
   - Owner: Abdelilah / DevOps.
   - [nginx/nginx.conf](./nginx/nginx.conf) · [docker-compose.yaml](./docker-compose.yaml)

5. **Nginx backend DNS momkin ywelli stale.**
   - `upstream backend { server backend:3000; }` kayresolve service name mlli Nginx kaybda. Ila backend container t3awed w IP tbedel bla reload/recreate dyal Nginx, momkin API ywelli 502.
   - Khass dynamic DNS resolution ola lifecycle test/reload m3a restart dyal backend.
   - [nginx/nginx.conf](./nginx/nginx.conf)

6. **HTTPS certificate self-signed.**
   - Browser direct l `https://localhost:8443` kay3ti `ERR_CERT_AUTHORITY_INVALID`; cross-browser checks ttestaw b temporary HTTP bridge, donc browser trust dyal TLS mazal ma tvalidach.
   - Chrome 157, Firefox 160 w Brave 157.1.99.56 dazo core browser matrix; Safari, Edge w physical mobile ma ttestawch. Brave Chromium-based, w Firefox howa engine l-mokhtalef f had test.
   - Browser matrix details w covered flows kaynin f README.
   - Qbel evaluation, certificate khaso ykoun trusted f environment dyal evaluator.
   - [nginx/certs](./nginx/certs)

7. **Dependency audit fih advisories.**
   - Frontend: 7 findings (2 critical, 1 high, 4 moderate); `npm audit --omit=dev`: 3 (1 high, 2 moderate).
   - Backend: 22 findings (3 high, 19 moderate).
   - Raji3o advisories w versions b tari9a compatible, w 3awdo tests.
   - [frontend/package.json](./frontend/package.json) · [backend/package.json](./backend/package.json)

8. **HighHeapUsage alert firing.**
   - Current heap ratio kan 94.5%, w alert threshold howa aktar mn 90% l moddat 5 d9aye9.
   - T2ekdo wach kayn memory issue bssa7 ola metric/threshold khasso correction; ma tkhalliwch alert firing bla tafsir f demo.
   - [monitoring/prometheus/alerts.yml](./monitoring/prometheus/alerts.yml)

9. **Demo data ma 3ndhach seed s7i7.**
   - `backend/prisma/seed.js` khawi, donc `make seed` ma kayzidch demo listings. Listings synthetic li tzado l test kayb9aw ghir f PostgreSQL volume l-khedam daba; fresh database ma ghadi ykounch fiha data dyal demo.
   - Khass seed reproducible ila bghit search/filter demo ykhdem mn clean setup.

## Gaps dyal frontend/backend

10. **Friend state w errors ma mconnectinch mzyan.**
    - Public profile frontend ma kay3ayet-ch l `GET /friends/checkisfriend/:id`; backend public-profile response ma kaybayan-ch friendship state.
    - `UserProfile` kaybdel state optimistic w kaykhbi errors; f unfriend row/count momkin yb9aw stale.
    - Khass load status mn backend, w rollback state + message ila request faila.

11. **Upload validation khas-ha tmatchi bin front/back.**
    - Backend kaythaq f `file.mimetype` bla signature/content check; had l-header momkin yetzawwar.
    - Frontend kay9bel `image/*`, backend kay9bel ghir JPEG/PNG/WebP. Khass limit formats f UI w backend yverify signatures.
    - [backend/src/middleware/upload.js](./backend/src/middleware/upload.js)

12. **Privacy Policy w Terms fihom claims dyal features ma kaynach.**
    - Kaydkro Google sign-in, messages, checkout/orders, reviews w recommendations bla implementation mconnecta f app.
    - 7ydo had claims ola implementiw features; legal text khaso ymatchi data li katjme3ha app.
    - [PrivacyPolicy](./frontend/src/pages/PrivacyPolicy/index.jsx) · [TermsOfService](./frontend/src/pages/TermsOfService/index.jsx)

13. **Translation w RTL partial.**
    - Status, Privacy Policy, Terms w chi validation/messages ba9yin hardcoded English; full RTL mirroring ma ttestach f screens kamlin.
    - Kmel translations w test marketplace, profile, forms, modals w status f mobile/desktop.

14. **Product cards ma kaykhdmouch b keyboard.**
    - `ProductCard` clickable `<div>` ma 3ndoch button/link semantics, focus ola Enter/Space activation.
    - S7e7 accessibility dyal open action w khalli delete ma ytriggerich open card.
    - [ProductCard.jsx](./frontend/src/components/product/ProductCard.jsx)

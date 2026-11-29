# Moshakil li y9dro ywa9fo evaluation

Had note kayjme3 ghir l-moshakil li y9dro y2atrou 3la najah dyal project, points, ola security. Natayej check: 29/11/2026. Ma tbedel hata source file f had l-check.

## Blockers mohimmin

1. **Module points: 13/14**
   - README kay7seb 13 points, walakin subject kaytaleb 14 validated points minimum.
   - Hadi hiya akbar risk dyal refusal: khas module wa7ed kamel w ykoun demonstrable bach twslo l 14. Mat7sbouch module na9es b7al file upload, translation kamla, ola RTL kamel.
   - [README.md](./README.md)

2. **API katrje3 502 mn Nginx**
   - Mlli backend container tbedel, Nginx b9a kayconnecta l-IP l9dim `172.18.0.8`, f wa9t li backend wla b-IP `172.18.0.13`.
   - Backend health kaykhdem direct, walakin requests li dazo mn Nginx kayrj3o 502. Hada y9der y3etel features li kay3awlo 3la API.
   - **Owner: Abdelilah / DevOps.** Khass Nginx y3awed yresolve service DNS, ola ytreload mlli backend container kayt3awed; mn ba3d khass ttesta routes mn browser/Nginx.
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

5. **GDPR confirmation page fiha reflected XSS risk**
   - `token` kayji mn URL query w kaytdakhel direct f HTML attribute bla escaping. Route dyal page ma kaytalebch login.
   - **Owner: Salah / GDPR.** Khass input dyal URL ma ytdakhelch direct f HTML; dir lih HTML escaping ola renderi page bla string interpolation.
   - [backend/src/controllers/gdpr.controller.js](./backend/src/controllers/gdpr.controller.js) · [backend/src/routes/gdpr.routes.js](./backend/src/routes/gdpr.routes.js)

6. **Dependency audit fih advisories**
   - Frontend: `npm audit` l9a 7 findings, menhom 2 critical f Vitest/test tooling; `--omit=dev` mazal kayban 3 findings f Vite/esbuild/source-map-js.
   - Backend: 22 findings f total, menhom 3 high mertabtin b Prisma dependencies.
   - **Owners: frontend dependency owner w Salah / backend.** Raji3o versions/advisories, update dependencies b tari9a compatible, w 3awdo tests. Hadi audit findings; ma kat3nich bo7dha belli exploit wa9e3, walakin khasskom tkouno wajdin tchre7o l-evaluator.
   - [frontend/package.json](./frontend/package.json) · [backend/package.json](./backend/package.json)

## Monitoring risk

7. **HighHeapUsage alert cha3el**
   - Prometheus 3ta heap usage qrib 94–96%, fo9 threshold dyal 90%. F nafs l-check, backend container memory kan qrib 55 MiB, donc l-alert y9der ykoun 3la nisba heap machi 3la memory pressure dyal container.
   - **Owner: Abdelilah / DevOps.** T2ekdo wach kayn memory issue bssa7; ila l-metric/threshold howa sabab, s7e7oh wla wjdo tafsir s7i7 9bel demo, 7it monitoring module claimed.
   - [monitoring/prometheus/alerts.yml](./monitoring/prometheus/alerts.yml)

# PI 1 — Sprint 1 — Status

**Sprint:** 1 (abgeschlossen)  
**PI:** 1  
**Stand:** 2025-03-12 (aktualisiert; Marktplatz, Build, Tests, Stripe-Vorbereitung ergänzt)

---

## Was erledigt ist

| Lieferbar | Team | Status | Evidence |
|-----------|------|--------|----------|
| ADR-001 Identity/SSO-Contract | System Architect + Badfellas | ✅ | `a11y-hub/docs/adr/ADR-001-identity-sso-contract.md` |
| Projektstruktur a11y-hub (Monorepo) | Badfellas | ✅ | `a11y-hub/` mit apps/identity, apps/events, packages/events-contract |
| Identity: Registrierung POST /api/v1/accounts/register | Badfellas | ✅ | Contract + Passwort-Hashing (scrypt), Persistenz |
| Identity: Persistenz (SQLite) | Badfellas | ✅ | sql.js, Datei `data/identity.sqlite`, keine nativen Builds |
| Identity: Login + JWT | Badfellas | ✅ | POST /api/v1/auth/login, jose (HS256), JWT_SECRET via .env |
| Event identity.user.registered | Badfellas | ✅ | Log; bei EVENT_BROKER_URL → POST an Broker |
| Event-Broker (minimal) | Badfellas | ✅ | apps/events: POST /api/v1/events, GET /api/v1/events?type=... |
| **Trust Center (Rockstars)** | Rockstars | ✅ | apps/a11y-match: Profile, Erfahrungslevel, Pending/Verified/Rejected |
| Profil + Erfahrungslevel (AFO-801) | Rockstars | ✅ | POST /profiles (experienceLevel Pflicht), nur für Experte |
| Verifizierungs-Workflow + Upload | Rockstars | ✅ | POST /profiles/me/verification (multipart), PATCH …/trust-status (Reviewer) |
| TTL Deletion bei Rejected | Rockstars | ✅ | Bei Rejected: Dokument physisch gelöscht, Pfad in DB geleert |
| can-monetize / TC-810-1 | Rockstars | ✅ | GET /profiles/me/can-monetize; Projektbörse: GET /profiles?trustStatus=Verified |
| ADR-002 Trust Center Contract | System Architect | ✅ | docs/adr/ADR-002-trust-center-contract.md, docs/bdd/TC-810-1-verkaufsblockade.md |
| **Spiele-Datenmodell (Snacks)** | Snacks | ✅ | apps/a11y-tech-guide: games, terms, game_terms |
| CPT „spiele“ + Pflichtfelder | Snacks | ✅ | title, kurzbeschreibung 280–500, medienart, altersfreigabe, spielbarkeit_sehen, bezug_quelle |
| Taxonomien (DRY) | Snacks | ✅ | genre, plattform, spieltyp, fokus_kleinkind, barriere_feature; kontextsensitiv validiert |
| Redaktions-Workflow | Snacks | ✅ | Draft (published_at NULL), POST …/publish; GET ?published=true |
| ADR-003 Spiele-Datenmodell | System Architect | ✅ | docs/adr/ADR-003-spiele-datenmodell.md |
| **Projektbörse (Rockstars)** | Rockstars | ✅ | apps/a11y-match: projects, applications |
| AFO-201 Ausschreibungen | Rockstars | ✅ | POST /projects (nur Auftraggeber) |
| AFO-203 Bewerbungen | Rockstars | ✅ | POST /projects/:id/applications (nur Verified Experte) |
| AFO-204 Tier-Limit | Rockstars | ✅ | Free 3, Premium 10 Bewerbungen/Monat |
| AFO-401 Maklergebühr | Rockstars | ✅ | Bei Annahme 10 % Budget in application.brokerFeeAmount |
| Monetarisierungs-Tier | Rockstars | ✅ | Profile.monetizationTier, PATCH /profiles/me |
| ADR-004 Projektbörse | System Architect | ✅ | docs/adr/ADR-004-projektboerse.md |
| **Marktplatz (Rockstars)** | Rockstars | ✅ | apps/a11y-match: products, orders, routes /api/v1/products, /api/v1/orders |
| Digitale Güter (Kurse/Templates) | Rockstars | ✅ | POST/GET/PATCH /products, POST …/publish, POST …/purchase |
| Verkaufsblockade TC-810-1 (Marktplatz) | Rockstars | ✅ | Publish nur bei Verified; 403 + Meldung sonst |
| Order-Split (AFO-704) | Rockstars | ✅ | platformFeeCents / sellerAmountCents in DB; completeOrder, optional Stripe createPaymentIntent |
| Stripe-Vorbereitung (AFO-704) | Rockstars | ✅ | lib/stripe.ts (createPaymentIntent), POST /orders/:id/complete; Doku docs/AFO-704-stripe-marktplatz.md |
| Build-Fix (Monorepo) | — | ✅ | @types/sql.js in identity, a11y-match, a11y-tech-guide; Regex-Fix games.ts (a11y-tech-guide) |
| Marktplatz-Tests | Rockstars | ✅ | vitest: tests/marketplace.integration.test.ts (TC-810-1, Produkt, Order) |

---

## Abhängigkeiten

- **Rockstars:** Nutzt Identity-JWT (gleicher JWT_SECRET); Profile und Trust in eigener DB (a11y-match).
- **Snacks:** Unverändert; kann parallel Spiele-Modell bauen.

---

## So prüfst du den Stand

**1. Identity (mit .env):**

```bash
cd Plattform/a11y-hub/apps/identity
echo 'JWT_SECRET=min-32-char-secret-for-local-dev-only' > .env
npm install && npm run dev
```

In anderem Terminal:

```bash
# Registrieren
curl -s -X POST http://localhost:3001/api/v1/accounts/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"securepass123","accountType":"Experte"}'

# Login (JWT)
curl -s -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"securepass123"}'
```

**2. Mit Event-Broker:**  
Terminal 1: `cd apps/events && npm run dev` (Port 3002)  
Terminal 2: Identity mit `EVENT_BROKER_URL=http://localhost:3002` starten, dann registrieren.  
Terminal 3: `curl -s http://localhost:3002/api/v1/events?type=identity.user.registered`

**3. A11y Match (Trust Center):**

```bash
cd Plattform/a11y-hub/apps/a11y-match
echo 'JWT_SECRET=min-32-char-secret-for-local-dev-only' > .env
echo 'REVIEWER_SECRET=reviewer-123' >> .env
npm run dev
```

Dann (mit JWT aus Identity-Login):

- `POST /api/v1/profiles` — Body `{"experienceLevel":"Senior"}`, Header `Authorization: Bearer <JWT>`
- `GET /api/v1/profiles/me` — eigenes Profil
- `GET /api/v1/profiles/me/can-monetize` — TC-810-1 (false bis Verified)
- `POST /api/v1/profiles/me/verification` — multipart File-Upload (z. B. PDF)
- `PATCH /api/v1/profiles/:id/trust-status` — Body `{"trustStatus":"Verified"}`, Header `X-Reviewer-Secret: reviewer-123`

**4. A11y Tech Guide (Spiele):**

```bash
cd Plattform/a11y-hub/apps/a11y-tech-guide
echo 'JWT_SECRET=dein-identity-secret-min-32-zeichen' > .env
npm run dev
```

- `GET /api/v1/terms` — alle Taxonomien (für Facetten-UI)
- `GET /api/v1/games` — Liste (optional `?medienart=Videospiel`, `?published=true`)
- `GET /api/v1/games/:id` — Detail inkl. terms
- `POST /api/v1/games` — Spiel anlegen (Draft), JWT, Body: title, kurzbeschreibung (280–500 Zeichen), medienart, altersfreigabe, spielbarkeit_sehen, bezug_quelle, termIds (IDs aus GET /terms)
- `POST /api/v1/games/:id/publish` — veröffentlichen

**5. Projektbörse (A11y Match):**

- `GET /api/v1/projects` — Liste (optional `?createdBy=`, `?status=open`)
- `POST /api/v1/projects` — Ausschreibung anlegen (JWT Auftraggeber), Body: title, description, budgetMin, budgetMax, deadline
- `POST /api/v1/projects/:id/applications` — bewerben (JWT Experte, Verified), Body: message (optional)
- `GET /api/v1/projects/:id/applications` — Bewerbungen (Inhaber: alle; Experte: eigene)
- `PATCH /api/v1/applications/:id/status` — Body `{"status":"accepted"|"rejected"}` (nur Projekt-Inhaber)
- `PATCH /api/v1/profiles/me` — Body `{"monetizationTier":"Premium"}` (Tier für Bewerbungslimit)

**6. Marktplatz (A11y Match):**

- Siehe **MARKTPLATZ_LOCAL_TEST.md** für curl-Beispiele.
- `GET /api/v1/products` — Liste (öffentlich); `GET /api/v1/products/me` — eigene (JWT)
- `POST /api/v1/products` — Anlegen (Draft), JWT Experte; `PATCH /api/v1/products/:id` — Update (nur Draft)
- `POST /api/v1/products/:id/publish` — veröffentlichen (nur Verified, TC-810-1)
- `POST /api/v1/products/:id/purchase` — Kauf (Order + optional Stripe clientSecret)
- `GET /api/v1/orders/me`, `GET /api/v1/orders/:id`, `POST /api/v1/orders/:id/complete`

**Tests:** `cd apps/a11y-match && npm run test`  
**Coverage:** `cd apps/a11y-match && npm run test:coverage` (siehe NFR-007)

---

## Architekturgates (NFR) – Verifizierung durch System Architect

Der Sprint wird **nicht zu 100 % als "Done" verbucht**, bis folgende Architekturgates durch den System Architect (Angela Merkel) verifiziert sind:

| NFR | Anforderung | Status | Evidence / Gap |
|-----|-------------|--------|----------------|
| **NFR-007** (Test Coverage) | Automatisierte Testabdeckung **mind. 80 %** | ⚠️ **Teilweise** | Identity **≥80 %** (Lines 83,6 %). a11y-match **~50 %** (Ziel 80 %; weitere Tests geplant). LCOV-Report für Sonar; CI führt test:coverage aus. |
| **NFR-006** (SonarQube Quality Gate) | Statisches SonarQube-Gate Note **„A“** (Technical Debt &lt; 5 %) | ⚠️ **Vorbereitet** | SonarCloud-Konfiguration + GitHub-Actions-Workflow (`.github/workflows/ci.yml`, `sonar-project.properties`) im Repo. Aktivierung: Projekt auf sonarcloud.io anlegen, `SONAR_TOKEN` setzen; siehe `a11y-hub/docs/NFR-006-007-Setup.md`. |

**Coverage-Metrik (NFR-007) – aktueller Stand:**

| Workspace | Line Coverage | Statements | Branches | Functions | Anmerkung |
|-----------|----------------|------------|----------|-----------|-----------|
| identity | **83,6 %** | 83,6 % | 81,8 % | 85 % | Integrationstests Register/Login |
| a11y-match | **50,3 %** | 50,3 % | 49 % | 58 % | Marktplatz-, Profile-, Projekt-Tests; Ziel 80 % |
| events | — | — | — | — | Kein Test-Runner konfiguriert |
| a11y-tech-guide | — | — | — | — | Kein Test-Runner konfiguriert |

**Referenzen:** `00 - Loslegen/NFR-006-sonarqube-quality-gate.md`, `00 - Loslegen/NFR-007-test-coverage.md`.

---

## Als Nächstes (Sprint 2 / PI 1)

1. **Snacks:** Facettensuche (Filter-API oder Erweiterung GET /games mit Facetten).
2. **Badfellas:** Cookie & Consent (DSGVO); Stripe Webhook (Signaturprüfung) für AFO-704.
3. **Frontend A11y Match:** Siehe **NAECHSTE_SCHRITTE_A11Y_MATCH.md** (Projektbörse, Trust Center, Marktplatz-UI).

---

**Sprint-Stand:** Ihr seid in **PI 1, Sprint 1**. Das funktionale Backend steht; der Sprint gilt **nicht als zu 100 % „Done“**, bis die NFR-Architekturgates (NFR-006, NFR-007) durch den System Architect verifiziert sind. Nächster Schritt: Sprint 2 planen, Coverage auf 80 % anheben, SonarQube in Pipeline integrieren.

**Sprint 2:** → **PI1_Sprint2_Status.md** (Kickoff erfolgt).

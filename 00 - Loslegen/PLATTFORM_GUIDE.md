# Plattform-Guide — A11y Hub (Stand nach B1–B2, Teil 1, C1, Teil 2)

Übersicht über **alle zentralen Features**, APIs und Konfiguration. Für Detail-Backlogs und NFRs siehe **WO_WAS_STEHT.md** und **PRODUCT_BACKLOG.md**.

---

## 1. Identity (SSO)

| Thema | Beschreibung |
|-------|--------------|
| **Pfad** | `a11y-hub/apps/identity/` |
| **Rollen** | Auftraggeber, Experte, Influencer, Endnutzer, **TechVendor** (AFO-901) |
| **Endpoints** | POST /api/v1/accounts/register, POST /api/v1/auth/login, GET /api/v1/me |
| **JWT** | Issuer `a11y-hub-identity`, Audience `a11y-hub`; gleicher Secret in Identity und Consumern (Match, Tech Guide) |

---

## 2. Events (Broker & Notifications)

| Thema | Beschreibung |
|-------|--------------|
| **Pfad** | `a11y-hub/apps/events/` |
| **API** | POST /api/v1/events `{ type, payload }`, GET /api/v1/events?type=… |
| **Order.Completed** | Wird von a11y-match (Stripe-Webhook) an EVENTS_URL gesendet |
| **Application.Created** | Wird von a11y-match (Projektbörse) an EVENTS_URL gesendet |
| **Slack (B2)** | Wenn `SLACK_WEBHOOK_URL` gesetzt: Einträge für Order.Completed und Application.Created werden dorthin gepostet |

**Umgebungsvariablen:** `EVENTS_URL` (in a11y-match), `SLACK_WEBHOOK_URL` (in events).

---

## 3. A11y Match (Trust Center, Projektbörse, Marktplatz)

| Thema | Beschreibung |
|-------|--------------|
| **Pfad** | `a11y-hub/apps/a11y-match/` |
| **Frontend** | `a11y-hub/apps/a11y-match-ui/` (React, Vite) |

### Trust Center (inkl. Teil 1 Backlog)

- **Profile:** POST/GET /api/v1/profiles, GET /api/v1/profiles/me, PATCH /api/v1/profiles/me, GET /api/v1/profiles/me/can-monetize, **GET /api/v1/profiles/me/application-stats**
- **Verifizierung:** POST /api/v1/profiles/me/verification (Multipart). **AFO-811:** Nur PDF, JPG, PNG. **NFR-012:** Optional Verschlüsselung at Rest (`VERIFICATION_ENCRYPTION_KEY` = 32 Bytes Hex).
- **Review:** PATCH /api/v1/profiles/:id/trust-status (Header `X-Reviewer-Secret`, optional `X-Reviewer-Id`). **AFO-812:** Nur manuell durch Admin/Compliance. **AFO-813:** Audit in Tabelle `trust_status_audit`.
- **Dokument abrufen:** GET /api/v1/profiles/:id/verification-document (Reviewer-Secret) — liefert entschlüsseltes Dokument.

### Projektbörse

- GET /api/v1/projects, POST /api/v1/projects, GET /api/v1/projects/:id/applications, **POST /api/v1/projects/:id/applications** (nur Verified, Tier-Limit). Events: **Application.Created** → EVENTS_URL.

### Marktplatz (inkl. B1)

- GET/POST /api/v1/products, GET /api/v1/products/me, POST /api/v1/products/:id/purchase (liefert `clientSecret` für Stripe), GET /api/v1/orders/me, **GET /api/v1/orders/:id**.
- **Stripe-Webhook:** POST /webhooks/stripe (payment_intent.succeeded → completeOrder, **Order.Completed** an EVENTS_URL wenn `EVENTS_URL` gesetzt).
- **Frontend:** Stripe Checkout (Elements) bei gesetztem `VITE_STRIPE_PUBLISHABLE_KEY`; Erfolgsansicht mit Order-Status-Polling; Bereich **„Meine Bestellungen“**.

**Umgebungsvariablen:** `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `EVENTS_URL`, `VERIFICATION_ENCRYPTION_KEY` (optional), `REVIEWER_SECRET`, `REVIEWER_ID` (optional).

---

## 4. A11y Tech Guide (Spiele, Foren, Apps)

| Thema | Beschreibung |
|-------|--------------|
| **Pfad** | `a11y-hub/apps/a11y-tech-guide/` |

### Spiele (E3)

- GET /api/v1/games (Facetten: medienart, altersfreigabe, spielbarkeit_sehen, termIds, published), GET /api/v1/games/:id, GET /api/v1/terms, POST/PATCH /api/v1/games, POST /api/v1/games/:id/publish.
- **UI:** GET /spiele (Filter, „X Ergebnisse“, „Alle Filter löschen“).

### Foren (C1, E5-F1)

- **API:** GET /api/v1/forum/threads, POST /api/v1/forum/threads (JWT), GET /api/v1/forum/threads/:id, GET /api/v1/forum/threads/:id/posts, POST /api/v1/forum/threads/:id/posts (JWT).
- **UI:** GET /foren (Thread-Liste), GET /foren/:threadId (Thread + Beiträge). Erstellen nur über API (JWT).

### App-Listing (Teil 2, AFO-902–905)

- **AFO-901:** Account-Typ **TechVendor** in Identity.
- **API:** GET /api/v1/apps (optional ?published=true), GET /api/v1/apps/:id, **POST /api/v1/apps** (JSON: title, description) — nur TechVendor. **POST /api/v1/apps/:id/compliance** (Multipart: VPAT/Konformitätserklärung, AFO-905). **POST /api/v1/apps/:id/publish** (Header **X-Editor-Secret**, AFO-903; blockiert ohne Compliance, AFO-905). **PATCH /api/v1/apps/:id/premium** (Header **X-Internal-Secret**, Body premiumUntil; intern, von a11y-match aufgerufen).
- **AFO-904 (Sponsoring):** a11y-match: **POST /api/v1/app-sponsoring/purchase** (Body `{ appId }`, JWT TechVendor) → Order + Stripe clientSecret. Nach Zahlung (Webhook) ruft a11y-match Tech Guide **PATCH …/apps/:id/premium** auf (premium_until = +30 Tage). UI: Seite „App-Sponsoring“ in a11y-match-ui (App-ID eingeben, Stripe-Checkout). Produkt „Premium-App-Platzierung“ (9,90 €) in a11y-match geseedet.

**Umgebungsvariablen:** `JWT_SECRET`/`IDENTITY_JWT_SECRET`, `EDITOR_SECRET`, `APP_COMPLIANCE_DIR` (optional).

---

## 5. Übersicht Umgebungsvariablen

| App | Variable | Bedeutung |
|-----|----------|-----------|
| Identity | (JWT_SECRET in Consumern) | Gemeinsamer Secret für JWT |
| a11y-match | STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET | Stripe |
| a11y-match | EVENTS_URL | Basis-URL des Events-Service (z. B. http://localhost:3002) |
| a11y-match | VERIFICATION_ENCRYPTION_KEY | 32 Bytes Hex für NFR-012 (optional) |
| a11y-match | REVIEWER_SECRET | Für PATCH trust-status und GET verification-document |
| events | SLACK_WEBHOOK_URL | Incoming Webhook für Order.Completed / Application.Created (optional) |
| a11y-match-ui | VITE_STRIPE_PUBLISHABLE_KEY | Stripe Checkout (optional) |
| a11y-tech-guide | EDITOR_SECRET | Für POST /api/v1/apps/:id/publish |
| a11y-tech-guide | INTERNAL_SECRET | Für PATCH /api/v1/apps/:id/premium (von a11y-match) |
| a11y-match | TECH_GUIDE_URL | Basis-URL des Tech Guide (für AFO-904 nach Zahlung) |
| a11y-match | TECH_GUIDE_INTERNAL_SECRET | Gleich wie Tech Guide INTERNAL_SECRET (für PATCH premium) |

---

## 6. Wo was steht (Referenz)

- **Planung & Backlog:** ERSTER_PI_BACKLOG.md, PRODUCT_BACKLOG.md, NAECHSTE_SCHRITTE_PLATTFORM.md  
- **Code:** WO_WAS_STEHT.md (Tabelle „Code (Monorepo)“)  
- **NFR Trust Center Storage:** NFR-011-012-Trust-Center-Storage.md  
- **ADRs:** a11y-hub/docs/adr/

---

**Letzte Aktualisierung:** Nach Umsetzung B1, B2, Teil 1 (AFO-811, AFO-813, NFR-012), C1 (Foren), Teil 2 (AFO-901–905 App-Marktplatz).

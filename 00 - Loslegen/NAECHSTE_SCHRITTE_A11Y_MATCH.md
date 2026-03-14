# Nächste Schritte A11y Match (Frontend & UX)

**Stand:** PI 1 Sprint 1; Marktplatz-API und Stripe-Vorbereitung (AFO-704) umgesetzt.

---

## ⚠️ Formelle Warnung (Change Control) — Requirements Engineer

Sobald im nächsten Sprint die Arbeit an den **UIs für Trust Center, Projektbörse und Marktplatz** beginnt, greifen die **vertraglichen Qualitäts-Gates**:

- **Trigger-Regel UI:** Jede Änderung am Frontend (HTML/CSS/JS) macht den **Auto-Audit**, den **Keyboard-Check** und den **Screenreader-Smoke-Test** zwingend pflichtig.
- **Core-UI-Vertrag:** Alle UIs für das B2B-Matchmaking **MÜSSEN zu 100 % nach WCAG 2.2 AAA zertifizierbar** sein.
- **Evidence-Policy (Harte Blockade):** Der **A11y-Agent (Der Terminator)** blockiert Pull Requests (**„No green pipeline, no done“**), wenn das verpflichtende **„A11y Evidence Template“** im PR fehlt.

**Auflage:** In Sprint 2 **explizit Zeitfenster für BDD- und Accessibility-Tests** einplanen. Ohne eingeplante Kapazität dafür ist das Sprint-Ziel UI nicht abnahmebereit.

**Referenzen:** `00 - Loslegen/UI_QUALITY_GATES.md`, `00 - Loslegen/A11Y_EVIDENCE_TEMPLATE.md`.

---

## Frontend (Rockstars) — Erste Version

- **App:** `apps/a11y-match-ui` (Vite + React + TypeScript).
- **Start:** `npm run dev:match-ui` (Port 5174); Identity (3001) und A11y Match (3003) müssen laufen.
- **Inhalte:** Login, Trust Center (Profil, can-monetize), Projektbörse (Projekte, Bewerben), Marktplatz (Produkte, Kaufen).
- **A11y:** Skip-Link, Fokus sichtbar, `aria-live` für Meldungen, semantische Struktur. Vor jedem PR: A11y Evidence Template (siehe UI_QUALITY_GATES.md).

---

## Bereits nutzbare APIs (Backend)

| Bereich | Endpunkte | Auth |
|--------|-----------|------|
| **Trust Center** | GET/POST /profiles, GET /profiles/me, /profiles/me/can-monetize, /profiles/me/verification, PATCH …/trust-status (Reviewer) | JWT / X-Reviewer-Secret |
| **Projektbörse** | GET/POST /projects, POST /projects/:id/applications, PATCH /applications/:id/status, PATCH /profiles/me (monetizationTier) | JWT |
| **Marktplatz** | GET/POST /products, GET /products/me, GET/PATCH /products/:id, POST …/publish, POST …/purchase, GET /orders/me, GET/POST …/orders/:id, POST …/complete | JWT (außer öffentliche GET) |

---

## Empfohlene Frontend-/UX-Schritte

### 1. Projektbörse (Auftraggeber & Experten)

- **Auftraggeber:** Liste offener Projekte, Formular „Ausschreibung anlegen“, eigene Ausschreibungen verwalten, Bewerbungen einsehen und annehmen/ablehnen.
- **Experten:** Liste offener Projekte (optional Filter), „Bewerben“-Button (nur bei Verified), Anzeige Bewerbungslimit (Free 3 / Premium 10 pro Monat), Tier-Upgrade (PATCH /profiles/me).
- **UX:** Klare Hinweise, wenn Verifizierung nötig ist; Anzeige von can-monetize (GET /profiles/me/can-monetize) vor monetären Aktionen.

### 2. Marktplatz (Verkauf & Kauf)

- **Verkäufer (Experten):** Eigene Produkte (GET /products/me), Anlegen/Bearbeiten (Draft), Veröffentlichen (nur bei Verified – TC-810-1). Hinweis, wenn „Verified“ fehlt.
- **Käufer:** Katalog (GET /products), Produktdetail, „Kaufen“ → Purchase → bei Stripe-Konfiguration Checkout mit clientSecret; sonst Hinweis „Zahlung in Vorbereitung“.
- **UX:** Trust-Badge bei Verified-Anbietern; klare Preise inkl. ggf. Plattformgebühr-Info.

### 3. Trust Center im UI

- Profil-Seite: Erfahrungslevel, Trust-Status (Pending/Verified/Rejected), Upload Verifizierungsdokument.
- Für Rejected: kurze Erklärung, ggf. erneuter Upload nach Rücksprache.

### 4. Technische Anbindung

- **Auth:** JWT von Identity (Login) in allen Requests als `Authorization: Bearer <token>`.
- **Basis-URL:** A11y Match z. B. `http://localhost:3003` (Dev) bzw. spätere Produktions-URL.
- **CORS:** Bereits für alle Origins aktiv; bei eigenem Frontend-Origin ggf. einschränken.

### 5. Priorisierung (Vorschlag)

| Priorität | Thema | Kurzbeschreibung |
|-----------|--------|------------------|
| P1 | Projektbörse – Listen & Bewerbung | Erstes nutzbares B2B-Feature für Auftraggeber und Experten. |
| P2 | Trust Center – Profil & Verifizierung | Transparenz und Verkaufsfreigabe (Verified). |
| P3 | Marktplatz – Katalog & Kauf | Produktliste, Detail, Kauf mit Stripe-Checkout. |
| P4 | Marktplatz – Verkäufer-Dashboard | Eigene Produkte, Draft/Publish, Umsatzübersicht. |

---

## Referenzen

- **Lokal testen:** `00 - Loslegen/MARKTPLATZ_LOCAL_TEST.md`
- **Stripe (AFO-704):** `a11y-hub/docs/AFO-704-stripe-marktplatz.md`
- **BDD Verkaufsblockade:** `a11y-hub/docs/bdd/TC-810-1-verkaufsblockade.md`
- **Sprint-Status:** `00 - Loslegen/PI1_Sprint1_Status.md`
- **UI Quality Gates (Pflicht ab Sprint 2):** `00 - Loslegen/UI_QUALITY_GATES.md`
- **A11y Evidence Template (Pflicht im PR):** `00 - Loslegen/A11Y_EVIDENCE_TEMPLATE.md`

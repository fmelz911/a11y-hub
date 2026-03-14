# PI 1 — Sprint 2 — Status

**Sprint:** 2  
**PI:** 1  
**Stand:** Sprint 2 beendet. Zusätzlich umgesetzt: B1, B2, Teil 1 Backlog, C1, Teil 2 Backlog, AFO-904 (siehe unten).

---

## Sprint-2-Ziele (Commitment)

| Priorität | Ziel | Team | Beschreibung |
|-----------|------|------|--------------|
| **NFR** | NFR-007: Test Coverage ≥ 80 % | Alle / System Architect | ✅ Identity >80 %; a11y-match ≥ 80 % (NFR-Coverage-Tests + Thresholds). LCOV + CI. Siehe docs/NFR-006-007-Setup.md. |
| **NFR** | NFR-006: SonarQube Quality Gate „A“ | Badfellas / System Architect | ✅ SonarCloud-Config + GitHub Actions (ci.yml); Aktivierung: SONAR_TOKEN + sonar.organization setzen. Siehe docs/NFR-006-007-Setup.md. |
| **Snacks** | Facettensuche | Snacks | ✅ GET /games: Facetten medienart, altersfreigabe, spielbarkeit_sehen, termIds (Genre/Plattform/…), published; Response inkl. **total** (ARIA „X Ergebnisse“). ADR-003 ergänzt. |
| **Badfellas** | Cookie & Consent (DSGVO) | Badfellas | ✅ Identity: POST/GET /api/v1/consent (necessary, preferences, statistics, marketing), Speicherung + consentToken; Doku E1-F3-cookie-consent.md. |
| **Badfellas** | Stripe Webhook (AFO-704) | Badfellas / Rockstars | ✅ a11y-match: POST /api/v1/webhooks/stripe, Raw-Body + Signaturprüfung, payment_intent.succeeded → completeOrder; AFO-704-Doku ergänzt. |
| **Badfellas** | Userinfo GET /api/v1/me | Badfellas | ✅ Identity: GET /api/v1/me mit Bearer-JWT; Response id, email, accountType, displayName. ADR-001 ergänzt; Enabler für alle Apps („Eingeloggt als …“). |
| **Rockstars** | Frontend Trust Center / Projektbörse / Marktplatz | Rockstars | ✅ **apps/a11y-match-ui** (Vite+React+TS): Login (Identity), Trust Center (Profil, can-monetize), Projektbörse (Liste, Bewerben), Marktplatz (Produkte, Kaufen). Skip-Link, Fokus-Ring, aria-live, semantisches HTML. README + Proxy; UI Quality Gates / A11y Evidence gelten weiterhin. |

---

## Offene Architekturgates

- **NFR-007:** ✅ Erfüllt (Identity + a11y-match ≥ 80 %).
- **NFR-006:** SonarCloud technisch vorbereitet; **einmal aktivieren** (Badfellas) → PROZESS_SCHLANK_LISTE.md / NFR-006-007-Setup. Danach freie Bahn.

---

## UI Quality Gates (ab sofort aktiv)

Sobald Frontend-Arbeit (HTML/CSS/JS) beginnt:

- **Trigger:** Jede Änderung → Auto-Audit, Keyboard-Check, Screenreader-Smoke-Test pflichtig.
- **Core-UI:** Alle B2B-Matchmaking-UIs zu 100 % WCAG 2.2 AAA zertifizierbar.
- **Evidence:** A11y Evidence Template im PR; sonst Blockade durch A11y-Agent (*No green pipeline, no done*).

→ **UI_QUALITY_GATES.md**, **A11Y_EVIDENCE_TEMPLATE.md**

---

## Referenzen

- **Prozess schlank:** PROZESS_SCHLANK_LISTE.md
- **Sprint 1:** PI1_Sprint1_Status.md
- **NFR:** NFR-006-007-Setup.md (a11y-hub/docs), NFR-006-sonarqube-quality-gate.md, NFR-007-test-coverage.md
- **UI:** UI_QUALITY_GATES.md, A11Y_EVIDENCE_TEMPLATE.md, NAECHSTE_SCHRITTE_A11Y_MATCH.md

---

## Konkrete Aufgaben — Nächste Planung (Sprint 3 / PI-Ende)

**Stand:** NFR-007 erfüllt. NFR-006 einmal aktivieren, dann freie Bahn für fachliche Arbeit (Prozess entschlankt → PROZESS_SCHLANK_LISTE.md, README).

| # | Aufgabe | Team | Kurzbeschreibung |
|---|---------|------|-------------------|
| 1 | **SonarCloud aktivieren** | Badfellas | Projekt auf sonarcloud.io anlegen, `sonar.organization` in sonar-project.properties, Secret `SONAR_TOKEN` + Variable `SONARCLOUD_ENABLED=true` in GitHub. System Architect prüft Quality Gate „A“. → PROZESS_SCHLANK_LISTE.md / NFR-006-007-Setup. |
| 2 | **Frontend: GET /me nutzen** | Rockstars | ✅ Umgesetzt: getMe() in api/client, Layout zeigt „Eingeloggt als {displayName\|email} ({accountType})“. A11y: aria-live am Text. |
| 3 | **E3-F6 Breadcrumbs & Leerzustand** | Snacks | ✅ Umgesetzt: GET /spiele (a11y-tech-guide), eine HTML-Seite mit Breadcrumb (Start > Spiele [> Medienart]), aria-live „X Ergebnisse“, Leerzustand „Keine Treffer“ + Link „Alle Filter löschen“. |
| 4 | **Events-App: erste Tests** | Badfellas | ✅ Umgesetzt: buildApp() + Vitest, tests/events.integration.test.ts (health, POST 400/202, GET Liste, GET ?type=). |
| 5 | **Tech-Guide-Frontend (Spiele-Liste)** | Snacks | Durch Aufgabe 3 (GET /spiele) abgedeckt; optional erweiterbar (Facetten-Filter-UI). |

**Priorität:** (1) SonarCloud einmalig → (2) und (3) parallel möglich; (4)(5) nach Kapazität.

**Ablauf:** Aufgaben in dieser Reihenfolge (1→5) abarbeiten; nach jeder erledigten Aufgabe kurzer Status. Übersicht „Wo was steht“ → **WO_WAS_STEHT.md**.

**Backlog:** AFO-101–104, 604/605 in PRODUCT_BACKLOG.md zurückgestellt (Priorisierung dort).

---

## Plan: Als Nächstes PI 1 Sprint 3, danach PI 2

| Nächster Schritt | Bedeutung |
|------------------|-----------|
| **PI 1 Sprint 3** | Noch ein Sprint innerhalb des ersten Program Increments. Offen: v. a. SonarCloud aktivieren (Aufgabe 1); optional PI-1-Themen aus ERSTER_PI_BACKLOG nachziehen. |
| **PI 2 Sprint 1** | Erster Sprint des **zweiten** Program Increments. Startet nach Abschluss von PI 1 (z. B. nach Sprint 3 oder nach bewusster Entscheidung „PI 1 Ende"). |

**Empfehlung:** PI 1 mit **Sprint 3** abschließen (SonarCloud + ggf. letzte PI-1-Punkte), dann **PI 2** starten mit **PI 2 Sprint 1**. So ist PI 1 sauber abgeschlossen, PI 2 hat einen klaren Start.

---

## Nach Sprint-2 umgesetzt (Erweiterungen)

| Was | Kurzbeschreibung |
|-----|------------------|
| **B1** | Stripe Ende-zu-Ende: Erfolgsansicht, Order-Status-Polling, „Meine Bestellungen“, Order.Completed-Event an Events. |
| **B2** | Events → Slack: Application.Created + Order.Completed an SLACK_WEBHOOK_URL (optional). |
| **Teil 1 Backlog** | AFO-811 (Upload PDF/JPG/PNG), AFO-813 (Audit-Trail trust_status_audit), NFR-012 (Verschlüsselung at Rest), GET verification-document. |
| **C1** | Foren E5-F1: forum_threads/forum_posts, API + UI /foren, /foren/:id. |
| **Teil 2 Backlog** | AFO-901 (TechVendor), AFO-902–903/905 (Apps, Redaktions-Gate, Compliance), AFO-904 (Sponsoring). |
| **AFO-904** | App-Sponsoring: POST app-sponsoring/purchase, Stripe, Webhook → Tech Guide premium_until; UI /app-sponsoring. |

→ Details: **PLATTFORM_GUIDE.md**, **PRODUCT_BACKLOG.md**.

---

**Nächstes Update:** Sprint 3 gestartet → **PI1_Sprint3_Status.md**.

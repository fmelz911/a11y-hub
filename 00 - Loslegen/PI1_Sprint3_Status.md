# PI 1 — Sprint 3 — Status

**Sprint:** 3  
**PI:** 1  
**Stand:** Sprint 3 gestartet. Fokus: NFR-006 (SonarCloud) abschließen, PI 1 sauber beenden; optional Demo-Vertical-Slice festhalten.

---

## Sprint-3-Ziele (Commitment)

| Priorität | Ziel | Team | Beschreibung |
|-----------|------|------|--------------|
| **NFR** | NFR-006: SonarCloud aktivieren | Badfellas | Projekt auf sonarcloud.io anlegen, `sonar.organization` in sonar-project.properties, Secret `SONAR_TOKEN` + Variable `SONARCLOUD_ENABLED=true` in GitHub. System Architect prüft Quality Gate „A“. → SONARCLOUD_DURCHGEHEN.md, a11y-hub/docs/NFR-006-007-Setup.md. |
| **PI-Ende** | M2/M3/M4 (Program Board) | — | M2: Trust Center live ✅. M3: Spiele-Backend lieferbar ✅. M4: Erste Integration (E2E) — Demo-Vertical-Slice Ende PI 1 (siehe NAECHSTE_SCHRITTE_PLATTFORM.md „Demo: Vertical Slice"). |

---

## Konkrete Aufgaben (Sprint 3)

Aus PI1_Sprint2_Status übernommen; Aufgaben 2–5 bereits erledigt.

| # | Aufgabe | Team | Status |
|---|---------|------|--------|
| 1 | **SonarCloud aktivieren** | Badfellas | ✅ Anmeldung/Projekt fertig. Repo: `sonar.organization=a11y-hub` gesetzt. Noch: GitHub SONAR_TOKEN + SONARCLOUD_ENABLED=true setzen → Push → Quality Gate „A" prüfen. |
| 2 | Frontend: GET /me nutzen | Rockstars | ✅ Erledigt (Sprint 2). |
| 3 | E3-F6 Breadcrumbs & Leerzustand | Snacks | ✅ Erledigt (Sprint 2). |
| 4 | Events-App: erste Tests | Badfellas | ✅ Erledigt (Sprint 2). |
| 5 | Tech-Guide-Frontend (Spiele-Liste) | Snacks | ✅ Durch Aufgabe 3 abgedeckt. |

**Priorität:** Aufgabe 1 (SonarCloud) zuerst; danach PI-1-Review und ggf. Demo-Vertical-Slice dokumentieren (DEMO_VERTICAL_SLICE.md oder Eintrag in diesem Dokument).

---

## Sprint 3 — Los geht's (Aufgabe 1: SonarCloud)

| # | Schritt | Wo | Erledigt |
|---|---------|-----|----------|
| 1 | Projekt auf **sonarcloud.io** anlegen (GitHub-Login → Analyze new project → Repo auswählen). Org-Name merken. | sonarcloud.io | ✅ |
| 2 | In **sonar-project.properties** `sonar.organization` auf eure Org setzen (Repo: `a11y-hub` vorbelegt). | `a11y-hub/sonar-project.properties` | ✅ |
| 3 | In SonarCloud: **My Account → Security** → Token erzeugen, kopieren. | sonarcloud.io | ✅ |
| 4a | GitHub Repo → **Settings → Secrets and variables → Actions**: Secret **SONAR_TOKEN** anlegen (Wert = Token). | GitHub | ⬜ ggf. prüfen |
| 4b | Eben dort: **Variables** → Variable **SONARCLOUD_ENABLED** = **true** anlegen. | GitHub | ⬜ ggf. prüfen |
| 5 | Commit + **Push** auf main/master → unter **Actions** den Lauf prüfen; Job **sonarcloud** sollte laufen. | Git + GitHub Actions | ⬜ |
| 6 | Auf sonarcloud.io Quality Gate prüfen (Ziel: Note „A“, Technical Debt < 5 %). NFR-006 abhaken. | sonarcloud.io | ⬜ |

Detail-Anleitung: **SONARCLOUD_DURCHGEHEN.md**. Technik: **a11y-hub/docs/NFR-006-007-Setup.md**.

---

## Optionale PI-1-Abschluss-Themen

- **Demo-Vertical-Slice:** ✅ **DEMO_VERTICAL_SLICE.md** angelegt (Slice 1: Marktplatz-Kauf — Apps, Env, Demo-Schritte). → NAECHSTE_SCHRITTE_PLATTFORM.md.
- **Backlog:** AFO-101–104, 604/605 in PRODUCT_BACKLOG.md bleiben zurückgestellt bis fachlich priorisiert.

---

## Referenzen

- **Sprint 1 & 2:** PI1_Sprint1_Status.md, PI1_Sprint2_Status.md  
- **SonarCloud:** 00 - Loslegen/SONARCLOUD_DURCHGEHEN.md, a11y-hub/docs/NFR-006-007-Setup.md  
- **NFR:** NFR-006-sonarqube-quality-gate.md, NFR-007-test-coverage.md  
- **Planung:** ERSTER_PI_BACKLOG.md, PROGRAM_BOARD_V1.md, WO_WAS_STEHT.md  
- **Demo:** NAECHSTE_SCHRITTE_PLATTFORM.md (Abschnitt „Demo: Vertical Slice")

---

**Nächstes Update:** Nach Push (SonarCloud-Job in CI) und Quality-Gate-Prüfung; danach PI-1-Abschluss / PI 2 Sprint 1.

# Wo was steht — Referenz (Kontext behalten)

Kurze Übersicht, damit in langen Sessions oder später nichts verloren geht. **Eine Stelle zum Nachschlagen.**

---

## Planung & Backlog

| Was | Wo |
|-----|-----|
| Epics/Features PI 1 | `00 - Loslegen/ERSTER_PI_BACKLOG.md` |
| Laufende Anforderungen, AFOs, Priorisierung | `00 - Loslegen/PRODUCT_BACKLOG.md` |
| Konkrete Aufgaben (Reihenfolge 1→5) | `00 - Loslegen/PI1_Sprint2_Status.md` → Abschnitt **„Konkrete Aufgaben — Nächste Planung“** |
| **Was bauen wir als nächstes?** | `00 - Loslegen/NAECHSTE_SCHRITTE_PLATTFORM.md` |
| **Plattform-Guide (Features, APIs, Env)** | `00 - Loslegen/PLATTFORM_GUIDE.md` |

---

## Sprint & Prozess

| Was | Wo |
|-----|-----|
| Aktueller Sprint-Stand (Commitments, NFR, nächste Schritte) | `00 - Loslegen/PI1_Sprint1_Status.md`, `PI1_Sprint2_Status.md`, `PI1_Sprint3_Status.md` |
| Prozess schlank (Kern/Optional, SonarCloud-Checkliste, Prozess vs. Qualität) | `00 - Loslegen/PROZESS_SCHLANK_LISTE.md` |
| Einstieg, Reihenfolge | `00 - Loslegen/README.md` |

**Regel:** Konkrete Aufgaben werden in der vorgegebenen Reihenfolge (1→5) abgearbeitet; nach jeder erledigten Aufgabe kurzer Status („X erledigt, nächste: Y“).

---

## NFR & Qualität

| Was | Wo |
|-----|-----|
| Coverage + SonarCloud Setup (technisch) | `a11y-hub/docs/NFR-006-007-Setup.md` |
| SonarCloud aktivieren (manuell) | `00 - Loslegen/SONARCLOUD_DURCHGEHEN.md` (Schritt für Schritt) |
| NFR-006/NFR-007 Vertragstexte | `00 - Loslegen/NFR-006-sonarqube-quality-gate.md`, `NFR-007-test-coverage.md` |
| UI Quality Gates, A11y Evidence | `00 - Loslegen/UI_QUALITY_GATES.md`, `A11Y_EVIDENCE_TEMPLATE.md` |

---

## Rollen & Rechte

| Was | Wo |
|-----|-----|
| Verbindliches Rollen- und Rechtekonzept | `Projekt-Doku/Rollen_und_Rechte_Konzept/Rollen- und Rechtekonzept: A11y Hub Ök.md` |
| Technische Referenz, Erweiterbarkeit | `a11y-hub/docs/rollen-rechte-referenz.md` |

---

## Code (Monorepo)

| Bereich | Pfad |
|---------|------|
| Identity (SSO, /me, Consent) | `a11y-hub/apps/identity/` |
| Events (Broker, Tests in tests/) | `a11y-hub/apps/events/` |
| A11y Match (Trust Center, Projektbörse, Marktplatz, Webhook, Events-Emission) | `a11y-hub/apps/a11y-match/` |
| A11y Tech Guide (Spiele, Foren E5-F1, App-Listing AFO-902–905, UI /spiele, /foren) | `a11y-hub/apps/a11y-tech-guide/` |
| Frontend B2B Match (Stripe Checkout, Meine Bestellungen, Trust Center, Projektbörse) | `a11y-hub/apps/a11y-match-ui/` |
| Events (Broker, Slack-Notifications bei Order/Application) | `a11y-hub/apps/events/` |
| CI, Sonar | `a11y-hub/.github/workflows/ci.yml`, `a11y-hub/sonar-project.properties` |
| ADRs | `a11y-hub/docs/adr/` |

---

**Letzte Aktualisierung:** Mitführung bei Änderungen an Struktur oder zentralen Dokumenten anpassen.

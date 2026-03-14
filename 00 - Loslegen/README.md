# So legt ihr los — A11y Hub, PI 1

Dieses Paket bringt euch von „Setup steht“ zu **erster laufender Iteration**. Ziel: SAFe-Szenario erproben, Dauer und Kosten messen, und die Plattform schrittweise bauen.

---

## Die drei Ziele (Business Owner)

1. **Blueprint:** Agentic-Zusammenarbeit als wiederholbares Modell für spätere Projekte.
2. **Produkt:** Plattform als Hilfesystem für Menschen, die Barrierefreiheit brauchen.
3. **Einkommensstrom:** Später Dienstleistungen über die eigene Plattform anbieten.

Dafür braucht ihr: **klaren Start**, **messbare Fortschritte**, **nachvollziehbare Kosten**.

---

## Was in diesem Ordner liegt (Schlank-Liste)

**Kern (aktiv nutzen):**

| Datei | Zweck |
|-------|--------|
| **README.md** (diese Datei) | Einstieg, Überblick |
| **ERSTER_PI_BACKLOG.md** | Epics/Features PI 1; Planungsbasis |
| **PRODUCT_BACKLOG.md** | Single Source of Truth für Anforderungen (AFOs, laufende Wünsche); Ablauf dort |
| **PI1_Sprint1_Status.md**, **PI1_Sprint2_Status.md** | Ein Status-Dokument pro Sprint — wo stehen wir, was erledigt |
| **PROZESS_SCHLANK_LISTE.md** | Welche Docs Kern sind, welche optional; SonarCloud-Checkliste; Prozess vs. Qualität |
| **WO_WAS_STEHT.md** | Referenz: wo Planung, Backlog, Sprint, NFR, Code stehen (Kontext behalten) |

**Optional / bei Bedarf:** PROGRAM_BOARD_V1, KOSTEN_UND_ZEIT, KOSTEN_ZEIT_LOG, DEFINITION_OF_READY, QUICK_START_CHECKLISTE, ERSTE_SPRINT_CHECKLISTE, ADR_VORLAGE, MARKTPLATZ_LOCAL_TEST, NAECHSTE_SCHRITTE_A11Y_MATCH. NFR-006/NFR-007 (Vertrag), UI_QUALITY_GATES, A11Y_EVIDENCE_TEMPLATE. Details → **PROZESS_SCHLANK_LISTE.md**.

---

## Empfohlene Reihenfolge (schlank)

1. **Backlog:** ERSTER_PI_BACKLOG + PRODUCT_BACKLOG lesen; Tickets/Stories ableiten.
2. **Sprint-Stand:** Aktuellen Sprint-Status (PI1_Sprint*_Status) prüfen; NFR-Gates (Coverage, SonarCloud) → a11y-hub/docs/NFR-006-007-Setup.md.
3. **Vor Sprint:** Aus Backlog priorisieren; DoR nur in den wichtigsten Punkten prüfen (DEFINITION_OF_READY optional).
4. **Nach Sprint:** Sprint-Status aktualisieren; Erledigtes im PRODUCT_BACKLOG markieren.
5. **SonarCloud (einmalig):** Badfellas → PROZESS_SCHLANK_LISTE.md bzw. NFR-006-007-Setup; danach freie Bahn für fachliche Arbeit.

---

## Wo was steht (Plattform-Ordner)

- **00 - Loslegen/** — Start-Paket (dieser Ordner); Product Backlog (PRODUCT_BACKLOG.md) für laufende Anforderungen.
- **Projekt-Doku/001 - Plattform/** — Vision, Anforderungen, Seitenstruktur (PDFs).
- **Projekt-Doku/Rollen_und_Rechte_Konzept/** — Rollen- und Rechtekonzept (verbindlich); technische Referenz & Erweiterbarkeit: `a11y-hub/docs/rollen-rechte-referenz.md`.
- **SAFe Leadership/** — Charter, Product Manager, RTE, System Architect, A11y, Requirements Engineer.
- **Team 1–3 (Badfellas, Rockstars, Snacks)/** — Team-Charter, Rollen-Skills, Ticket-Template, A11y, Self-Learning.
- **Team-Charter/, ticket-template/, Self-Learning/** — Projekt-unabhängige Vorlagen.

---

## Nächster konkreter Schritt

**Jetzt:** [PI1_Sprint3_Status.md](./PI1_Sprint3_Status.md) prüfen (Sprint 3 — SonarCloud, PI-1-Abschluss). Dann [ERSTER_PI_BACKLOG.md](./ERSTER_PI_BACKLOG.md) bzw. [PRODUCT_BACKLOG.md](./PRODUCT_BACKLOG.md) für die nächsten fachlichen Aufgaben nutzen. Optionale Checklisten → [PROZESS_SCHLANK_LISTE.md](./PROZESS_SCHLANK_LISTE.md).

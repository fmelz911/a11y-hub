# Schlank-Liste Prozess — Was bleibt, was ist optional?

Diese Liste fasst zusammen, welche Artefakte wir **als Kern** brauchen, welche **optional** sind und wo wir bewusst schlanker werden.

---

## 1. Kern-Dokumente (nicht anfassen, aktiv verwenden)

Diese Dateien sind die **Basis des Prozesses**. Sie bleiben und werden aktiv gepflegt:

| Datei | Zweck |
|-------|-------|
| `README.md` | Einstieg und Überblick in `00 - Loslegen`. |
| `ERSTER_PI_BACKLOG.md` | Epics/Features für PI 1; Grundlage für Planung. |
| `PRODUCT_BACKLOG.md` | Single Source of Truth für laufende Anforderungen (inkl. AFOs). |
| `PI1_Sprint1_Status.md`, `PI1_Sprint2_Status.md`, `PI1_Sprint3_Status.md` | Je **ein** Status-Dokument pro Sprint (statt vieler). |
| `NFR-006-sonarqube-quality-gate.md` | Vertraglicher NFR zu SonarCloud (Quality Gate A). |
| `NFR-007-test-coverage.md` | Vertraglicher NFR zu Coverage ≥ 80 %. |
| `a11y-hub/docs/NFR-006-007-Setup.md` | Technische Umsetzung von Coverage + SonarCloud. |
| `UI_QUALITY_GATES.md` + `A11Y_EVIDENCE_TEMPLATE.md` | Verbindliche A11y-Gates für B2B-Match-UIs. |

**SonarCloud (Badfellas, NFR-006):** Schritt-für-Schritt → **SONARCLOUD_DURCHGEHEN.md**. Kurz: Projekt auf sonarcloud.io anlegen, `sonar.organization` in `sonar-project.properties` setzen, `SONAR_TOKEN` (Secret) + `SONARCLOUD_ENABLED=true` (Variable) in GitHub, dann Push und Quality Gate prüfen.

---

## 2. Optionale Hilfs-Dokumente (bei Bedarf, nicht Pflicht im Alltag)

Diese Dateien sind **Hilfen**, keine Pflichtlektüre vor jedem Sprint. Sie dürfen leichtgewichtig genutzt oder später zusammengeführt werden:

| Datei | Rolle |
|-------|-------|
| `PROGRAM_BOARD_V1.md` | Nur nutzen, wenn ihr aktiv PI-Planung/Abhängigkeiten visualisieren wollt. |
| `KOSTEN_UND_ZEIT.md`, `KOSTEN_ZEIT_LOG.md` | Für Kosten-/Zeiterfassung, wenn ihr das explizit tracken möchtet. |
| `DEFINITION_OF_READY.md` | Gilt als **Richtlinie**, nicht als starres Gate; Fokus auf die wichtigsten 3–5 Punkte. |
| `QUICK_START_CHECKLISTE.md`, `ERSTE_SPRINT_CHECKLISTE.md` | Dienen vor allem für den allerersten Start (PI 1); später nur noch als Referenz. |
| `ADR_VORLAGE.md` | Nur verwenden, wenn tatsächlich eine **Architekturentscheidung** getroffen wird (nicht für jedes kleine Detail). |
| `MARKTPLATZ_LOCAL_TEST.md` | Praktische Curl-Beispiele; hilfreich beim Debuggen, aber nicht prozesskritisch. |
| `NAECHSTE_SCHRITTE_A11Y_MATCH.md` | Guidance für Rockstars-Frontend; bleibt als Referenz, muss nicht jedes Mal gelesen werden. |

Wenn der Prozess sich „zu schwer“ anfühlt, könnt ihr euch im Alltag auf **Kern-Dokumente + ausgewählte Hilfen** beschränken.

---

## 3. Archiv / Nur PI-1-spezifisch

Diese Artefakte gelten vor allem für die **allererste Inbetriebnahme** und können später in ein Archiv/Unterordner verschoben werden:

| Datei | Bemerkung |
|-------|-----------|
| `QUICK_START_CHECKLISTE.md` | War wichtig für den Start von PI 1; später optional. |
| `ERSTE_SPRINT_CHECKLISTE.md` | Speziell für den ersten Sprint; danach eher Vorlage als Pflicht. |

Statt viele neue Dokumente zu erzeugen, sollten wir:

- Bestehende Kern-Dokumente konsequent nutzen (Backlog, Sprint-Status, NFR-Setup).  
- Bei neuen Themen **erst prüfen**, ob eine bestehende Datei passt, bevor eine neue angelegt wird.

---

## 4. Kurzbewertung Prozess vs. Qualität

- **Beibehalten:** NFR-006/007, Backlog (inkl. AFOs), Rollen- und Rechtekonzept, eine klare Sprint-Status-Seite, UI-Quality-Gates. Sie bringen echte Qualität.  
- **Schlanker nutzen:** Definition of Ready, Checklisten, Program Board – hilfreiche Tools, aber nicht alles muss vor jedem Sprint „perfekt befüllt“ sein.  
- **Regel:** Lieber **wenige, lebendige Dokumente**, die ihr wirklich nutzt, als viele PDFs/Markdowns, die niemand liest.

**Konkrete Aufgaben:** Siehe PI1_Sprint2_Status.md → „Konkrete Aufgaben — Nächste Planung“. Werden in Reihenfolge (1→5) abgearbeitet; nach jeder Aufgabe kurzer Status. Übersicht aller Orte → **WO_WAS_STEHT.md**.


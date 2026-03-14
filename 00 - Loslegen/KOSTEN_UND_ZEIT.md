# Kosten- und Zeiterfassung — A11y Hub

Damit ihr **„wie lange“** und **„wie teuer“** beantworten könnt, braucht ihr eine einfache, durchhaltbare Erfassung. Hier: was erfassen, wie auswerten.

---

## 1. Was erfassen?

### Option A: Minimal (empfohlen zum Start)

| Was | Wo notieren | Zweck |
|-----|-------------|--------|
| **Kalenderzeit pro PI/Sprint** | z. B. eine Zeile pro Sprint: „Sprint 1: 01.03.–14.03.“ | Dauer bis Meilenstein |
| **Erledigte Story Points (oder Ticket-Anzahl) pro Sprint** | Backlog-Tool / Tabelle | Velocity für Hochrechnung |
| **Stunden (oder Agent-Nutzung) pro Team/Sprint** | Tabelle oder Tool (siehe unten) | Kosten pro Sprint/PI |

### Option B: Detaillierter

- **Pro Ticket:** geschätzte vs. tatsächliche Stunden (oder Points).
- **Pro Rolle/Agent:** genutzte Zeit (wenn ihr Agent-Sessions trackt).
- **Pro Epic:** kumulierte Stunden/Points bis „Done“.

---

## 2. Einfache Vorlage (Tabelle)

Kopiert diese Tabelle in eine Tabellenkalkulation oder ein Markdown-Dokument und füllt sie pro Sprint aus.

| PI | Sprint | Start | Ende | Story Points erledigt | Geschätzte Stunden (oder Agent-Sessions) | Bemerkung |
|----|--------|-------|------|------------------------|-------------------------------------------|-----------|
| 1 | 1 | | | | | |
| 1 | 2 | | | | | |
| 1 | 3 | | | | | |
| 2 | 1 | | | | | |

**Stunden:** Wenn ihr mit Agenten arbeitet: z. B. „X Stunden Cursor/Agent“ oder pauschale „Sprint-Kosten“ (z. B. Tagessatz × Tage).

---

## 3. Auswertung: Dauer & Kosten

### Dauer bis „MVP“ / Meilenstein

- **Velocity:** Durchschnitt „Story Points pro Sprint“ (oder Tickets pro Sprint) aus 2–3 Sprints.
- **Backlog-Rest:** Geschätzte Points (oder Tickets) bis zum gewünschten MVP (aus ERSTER_PI_BACKLOG.md und Folge-PIs).
- **Hochrechnung:** Backlog-Rest ÷ Velocity = grobe Anzahl Sprints → Sprints × Sprint-Länge = Kalenderzeit.

Beispiel: 80 Points Rest, 20 Points/Sprint → 4 Sprints → 8 Wochen (bei 2-Wochen-Sprints).

### Kosten

- **Pro Sprint:** Stunden × Stundensatz (oder Agent-Kosten) = Sprint-Kosten.
- **Pro PI:** Summe Sprint-Kosten des PIs.
- **Bis MVP:** Summe aller Sprints bis zum definierten MVP.

### Einkommensstrom (später)

- Wenn ihr die Plattform nutzt, um Dienstleistungen anzubieten: **Umsatz durch Plattform** getrennt erfassen.
- **Blueprint-Nutzung:** Wenn ihr das SAFe/Agentic-Setup für andere Kunden anbietet: Projekttage/Kosten pro Kunde tracken.

---

## 4. Wo erfassen?

- **Markdown/CSV im Repo:** z. B. `00 - Loslegen/KOSTEN_ZEIT_LOG.md` oder `kosten_zeit.csv` — versionierbar, transparent.
- **Tabellenkalkulation (Excel/Google Sheets):** gut für Berechnungen und Grafiken.
- **Backlog-Tool:** viele Tools (Jira, GitHub Projects, Linear) haben Velocity-Charts und Zeiterfassung; wenn ihr das nutzt, reicht das für Points und ggf. Stunden.

Empfehlung: **Eine** Quelle der Wahrheit wählen (z. B. eine Datei im Repo oder ein Sheet) und ab Sprint 1 konsequent pflegen.

---

## 5. Review-Termin

- **Nach jedem PI:** 30 Minuten „Kosten & Zeit Review“:
  - Ist die Erfassung vollständig?
  - Hochrechnung „Dauer bis MVP“ und „Kosten bis MVP“ aktualisieren.
  - Entscheidung: PI 2 Scope anpassen oder beibehalten?

Damit habt ihr belastbare Zahlen für den Business Case (Blueprint, Produkt, Einkommensstrom).

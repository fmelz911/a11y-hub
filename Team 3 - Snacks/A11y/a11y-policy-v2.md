---
name: a11y-policy-v2
description: Übergreifende A11y-Policy (WCAG 2.2 AA / EN 301 549) als verpflichtender Qualitätsrahmen. Gilt für alle Rollen. Enthält Trigger-Regeln, Evidence-Policy und schlanke Gates.
---

# A11y Policy v2 (verpflichtend)

## Zielstandard
- Primär: **WCAG 2.2 AA**
- Kontext EU/DE: **EN 301 549** (wo anwendbar)
- Prinzip: **No ARIA is better than bad ARIA.** Nutze ARIA nur, wenn Semantik nicht reicht.

## Trigger: Wann ist welcher Check Pflicht?
1) **UI/Frontend geändert (HTML/CSS/JS/Design System/Copy):**
   - Auto-Audit **+** Keyboard-Check **+** Screenreader-Smoke **pflicht**
2) **Nur Backend/Infra geändert:**
   - A11y-Checks **nur**, wenn sich UI-Verhalten/Fehler/Validierung/Content sichtbar ändert
3) **Formulare / Dialoge / Navigation / Routing / Tabellen:**
   - Zusätzliche Fokus-/Fehler-/Semantik-Checks (siehe unten) **pflicht**
4) **Medien (Audio/Video) hinzugefügt/angepasst:**
   - Untertitel/Transkript-Regeln **pflicht**

## Definition of Done (A11y) — Evidence-Policy
Bei jedem „DONE“-Claim für UI-relevante Tickets muss im Ticket oder PR stehen:
- **Auto-Audit Evidence:** Tool + Ergebnis (Run-ID/Report/Link)
- **Keyboard Evidence:** 3 Bulletpoints: Tab-Reihenfolge ok? Fokus sichtbar? Interaktionen möglich?
- **Screenreader Evidence (Smoke):** 2 Bulletpoints: Überschriften/Landmarks ok? Controls mit Name/Role/Value?

> **Keine Evidence ⇒ gilt als "in progress, nicht claimed done".**

## Harte Gates (so klein wie möglich, so hart wie nötig)
- **PR/Merge:** keine Merge ohne erfüllte Evidence-Policy (UI-Trigger).
- **CI:** automatisierter A11y-Check läuft bei UI-Änderungen.
- **No green pipeline, no done.**

---

# Praktische Regeln (konkret, agent-tauglich)

## Semantik & Struktur
- Nutze native Elemente: `button`, `a`, `input`, `label`, `fieldset/legend`, `nav`, `main`, `header`, `footer`.
- **Landmarks:** `main` genau 1× pro Seite, Navigation als `nav`.
- **Headings:** Hierarchie ohne Sprünge; Seite hat sinnvolles `h1`.
- **Sprache:** `html[lang]` korrekt, bei Sprachwechseln `lang` setzen.

## Tastatur & Fokus
- Alles interaktive ist per Tastatur bedienbar (ohne „Fallen“).
- **Fokus sichtbar** (nicht entfernt; ausreichender Kontrast).
- **Fokusreihenfolge** folgt visueller/semantischer Logik.
- **Route Change / Page Change:** Fokus wird sinnvoll gesetzt (z. B. auf `main` oder `h1`), damit Kontext nicht verloren geht.

## Dialoge/Overlays/Popovers
- Dialog hat **korrekte Semantik** (`role="dialog"`/`aria-modal="true"` wo passend).
- Fokus beim Öffnen **in den Dialog**, beim Schließen **zurück zum Auslöser**.
- ESC schließt (wenn nicht fachlich verboten), Close-Button ist erreichbar.
- Fokus wird nicht "hinter" dem Dialog bedienbar (Focus trap / inert).

## Formulare & Fehlerbehandlung (häufigster Fail)
- Jedes Feld hat ein **programmatisch verknüpftes Label** (`label for` / `aria-labelledby`).
- Fehlermeldungen sind:
  - eindeutig formuliert,
  - am Feld verknüpft (`aria-describedby`),
  - Status am Feld (`aria-invalid`) wo passend.
- Pflichtfelder sind **nicht nur über Farbe** erkennbar.
- Optional: Fehlerzusammenfassung oben (insb. bei großen Formularen).

## Nicht-Text-Inhalte
- Bilder mit Informationsgehalt haben **Alt-Text**, dekorative Bilder sind **leer** (`alt=""`).
- Icons, die Bedeutung tragen, brauchen einen zugänglichen Namen (nicht nur Tooltip).

## Kontrast, Zoom, Reflow, Motion
- Kontrast erfüllt WCAG (Text, UI-Komponenten).
- **Zoom 200%**: nutzbar ohne Funktionsverlust.
- **Reflow:** bei ~320px Breite keine horizontale Scroll-Hölle (außer unvermeidbare Tabellen — dann Alternativen).
- Respektiere `prefers-reduced-motion` (keine zwingende Animation).

## Medien
- Video: Untertitel, wenn Sprache/Audio relevant.
- Audio-only: Transkript, wenn Inhalt relevant.
- Autoplay vermeiden; falls nötig: leicht stoppbar.

## XR / 3D (falls vorhanden)
- Mindestens **eine alternative Interaktionsmethode** (Controller/Hand/Voice/Eye je nach Plattform).
- Lesbarkeit: ausreichende Größe/Abstand/Timing, keine flackernden Effekte.
- Comfort: Snap-Turn/Teleport/Seated Mode als Option, wenn Bewegung im Raum.

---

# Minimaler Tooling-Vorschlag (nicht vorgeschrieben)
- Auto: axe / pa11y / Lighthouse (je nach Stack)
- Manual: Keyboard + 2-Min Screenreader-Smoke (NVDA/VoiceOver je nach OS)

# "A11y Evidence" Template (für PR/Ticket)
- Auto-Audit: Tool + Ergebnis + Link/ID:
- Keyboard: Tab-Reihenfolge / Fokus sichtbar / alle Controls erreichbar:
- Screenreader-Smoke: Landmarks/Headings ok? Controls korrekt benannt?
- Besonderheiten: (Forms/Dialoge/Media/XR) kurz notieren:

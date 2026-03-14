# UI Quality Gates — B2B Matchmaking (Trust Center, Projektbörse, Marktplatz)

**Gültig ab:** Sprint 2 (sobald Frontend-Arbeit beginnt)  
**Verantwortung:** Requirements Engineer; Durchsetzung: A11y-Agent („Der Terminator“) in der Pipeline  
**Quelle:** Vertragliche Qualitäts-Gates, Core-UI-Vertrag

---

## 1. Trigger-Regel UI

**Jede Änderung am Frontend (HTML/CSS/JS)** macht folgende Checks **zwingend pflichtig**:

| Check | Beschreibung |
|-------|--------------|
| **Auto-Audit** | Automatisierter Accessibility-Audit (z. B. axe-core, Lighthouse Accessibility) auf betroffenen Seiten/Flows. |
| **Keyboard-Check** | Alle interaktiven Funktionen müssen vollständig per Tastatur bedienbar sein (Fokus, Tab-Reihenfolge, keine Keyboard Traps). |
| **Screenreader-Smoke-Test** | Mindestens ein Smoke-Test mit Screenreader (z. B. NVDA/VoiceOver) oder vereinbarter Ersatz (z. B. axe + manuelle Checkliste) pro betroffener UI. |

Ohne bestandene Trigger-Checks gilt die Änderung **nicht** als abnahmebereit.

---

## 2. Core-UI-Vertrag (WCAG 2.2 AAA)

Alle UIs, die für das **B2B-Matchmaking** (Trust Center, Projektbörse, Marktplatz) gebaut werden, **MÜSSEN zu 100 % nach WCAG 2.2 AAA zertifizierbar** sein.

- Keine Ausnahmen ohne schriftliche Freigabe (Change Control).
- Evidence hierfür ist Teil des **A11y Evidence Template** (siehe unten).

---

## 3. Evidence-Policy (Harte Blockade)

- Der **A11y-Agent (Der Terminator)** blockiert Pull Requests **gnadenlos**, wenn das verpflichtende **„A11y Evidence Template“** im PR fehlt.
- **Regel:** *No green pipeline, no done.*
- Das Template muss im PR (Beschreibung oder als angehängte Checkliste) ausgefüllt bzw. referenziert werden.

---

## 4. Sprint-Planung

**Teams müssen in Sprint 2 explizit Zeitfenster für**

- BDD-Tests (z. B. Gherkin-Szenarien für kritische UI-Flows),
- Accessibility-Tests (Auto-Audit, Keyboard, Screenreader-Smoke),

**einplanen.** Ohne eingeplante Kapazität für diese Tests ist das Sprint-Ziel „UI für Trust Center / Projektbörse / Marktplatz“ nicht abnahmebereit.

---

## Referenzen

- **A11y Evidence Template:** `00 - Loslegen/A11Y_EVIDENCE_TEMPLATE.md`
- **Nächste Schritte Frontend:** `00 - Loslegen/NAECHSTE_SCHRITTE_A11Y_MATCH.md` (inkl. formeller Warnung)

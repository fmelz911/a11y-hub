# A11y Evidence Template (Pflicht im PR)

**Verwendung:** Bei jedem Pull Request, der **Frontend (HTML/CSS/JS)** für Trust Center, Projektbörse oder Marktplatz ändert, **MUSS** dieses Template ausgefüllt bzw. im PR referenziert werden. Ohne vollständiges Template blockiert der A11y-Agent den Merge (*No green pipeline, no done*).

---

## Checkliste (im PR ankreuzen / ausfüllen)

| # | Prüfung | Erledigt | Anmerkung / Link |
|---|---------|----------|-------------------|
| 1 | **Auto-Audit** (z. B. axe-core, Lighthouse A11y) auf geänderten Seiten durchgeführt | ☐ |  |
| 2 | **Keine neuen Critical/Serious**-Befunde (0 Violations) | ☐ |  |
| 3 | **Keyboard-Check:** Alle neuen Interaktionen per Tastatur bedienbar, keine Keyboard Traps | ☐ |  |
| 4 | **Screenreader-Smoke-Test** (oder vereinbarte Alternative) für geänderte Flows durchgeführt | ☐ |  |
| 5 | **WCAG 2.2 AAA:** Geänderte Inhalte entsprechen AAA (oder dokumentierte Ausnahme mit Freigabe) | ☐ |  |
| 6 | BDD-/A11y-Tests für geänderte Flows ergänzt oder aktualisiert | ☐ |  |

---

## Optionale Felder (empfohlen)

- **Audit-Report:** Link zu Artefakt oder Screenshot (z. B. Lighthouse, axe DevTools).
- **Getestete Screenreader:** z. B. NVDA, VoiceOver, JAWS.
- **Getestete Browser:** z. B. Chrome, Firefox, Safari.

---

**Referenz:** UI Quality Gates (`00 - Loslegen/UI_QUALITY_GATES.md`), NFR-006 / NFR-007.

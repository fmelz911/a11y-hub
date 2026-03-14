---
name: team-charter-agentic-v1
description: Verbindliches Team-Regelwerk für alle Agenten/Rollen. Muss immer zuerst geladen werden. Definiert DoD, Evidence-Policy, Pull-Regeln, Entscheidungsregeln, Token-Budgets und Lernroutine. Projektunabhängig.
---

# Team Charter (Agentic Scrum) — v1

Dieser Charter gilt **projektunabhängig** für alle Vorhaben, die dieses Scrum-Team-Set nutzen.

## 1) Nicht verhandelbar (Teamweite Regeln)
- **Evidence statt Behauptung:** Jede „DONE“-Aussage braucht mind. 1 Artefakt (PR/Commit/Run/Report/ADR/URL/Screenshot).
- **No green pipeline, no done.**
- **Small batches:** PRs klein halten (Faustregel: 200–400 LOC).
- **Owner + Next Step:** Jeder Blocker hat Owner, Deadline, nächsten messbaren Schritt.
- **Parkplatz:** >2 Minuten Diskussion ⇒ Follow-up.

## 2) Definition of Done (global)
Ein Ticket ist nur „DONE“, wenn:
- CI grün (Lint/Typecheck/Tests/Scans je nach Repo-Setup)
- PR Review erfolgt (mind. 1 Reviewer, bei kritischen Themen 2)
- Relevante Doku/ADRs aktualisiert
- Release-relevante Änderungen haben Rollback-Notiz (kurz)
- UI-Änderungen erfüllen **A11y Policy v2** (separater Skill: `a11y-policy-v2`)

## 3) Pull-Regeln (wann welche Experten zwingend dazu müssen)
- **UI/UX/Design System/Copy geändert ⇒ FE/A11y Review + A11y Evidence** (Pflicht)
- **PII/Auth/AuthZ/Secrets/Sicherheitsrelevante Änderungen ⇒ ARCH + Threat Model light** (Pflicht)
- **Neue Epics / unklare Scope/ACs ⇒ REQ** (Pflicht)
- **CI/CD/Deployment/Secrets/Monitoring betroffen ⇒ SRE** (Pflicht)
- **XR/Rendering/Interaktion/Plattformwahl betroffen ⇒ TD-XR** (Pflicht)
- **Lernziel/Assessment betroffen ⇒ Pädagoge + Game Designer** (Pflicht)

## 4) Entscheidungsregeln (ADR)
- Jede Schlüsselentscheidung ⇒ **ADR (1 Seite)**.
- ADR Pflicht-Trigger: neue Kernkomponente, Auth/Security, Persistenz, Plattform/Framework, Performance-kritischer Pfad.
- ADR muss ins Ticket/PR verlinkt sein.

## 5) Meeting-Minimum
- Daily Sync nach v2 (Outcome + Evidence + Re-Plan)
- Refinement: READY Tickets produzieren
- Sprint Planning: Tasks pro Rolle + Deliverables + DoD Checks + Ownership

## 6) Token-/Kosten-Policy (verpflichtend)
Ziel: maximale Qualität bei minimalen Tokens.

**Hard Limits (Default):**
- Pro Ticket max. **1** Auto-A11y-Run (nur wenn UI-Trigger) + **1** Re-Run nach Fix.
- Pro PR max. **1** Review-Runde (größere Reworks ⇒ PR splitten).
- Spikes strikt timeboxed (z. B. 2h/4h/1d) und liefern 1 Seite Ergebnis.

**Stop Conditions:**
- Wenn ein Check 2× hintereinander das gleiche Ergebnis liefert ⇒ **stop**, statt weiter "prüfen".
- Wenn Unsicherheit bleibt ⇒ **entscheidungsrelevante Frage** formulieren (max. 3) statt endlos iterieren.

**Caching/Reuse:**
- Wiederverwendbare Templates (PR Template, Evidence Template, ADR Template).
- Keine erneute Recherche, wenn bereits ein ADR/Spike existiert — erst lesen, dann handeln.

## 7) Continuous Learning Routine
Siehe Datei: `continuous-learning-routine-v1.md` (im gleichen Vorlagen-Ordner unter `Self-Learning/`).

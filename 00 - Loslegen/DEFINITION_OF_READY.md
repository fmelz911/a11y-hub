# Definition of Ready (DoR) — A11y Hub

Ein Ticket ist **sprintreif** („Ready“), wenn es die folgenden Bedingungen erfüllt. Kein Ticket geht in den Sprint, ohne DoR zu erfüllen.

---

## Pflicht-Checkliste (alle Tickets)

- [ ] **Titel** ist kurz und eindeutig.
- [ ] **Problem / Value** ist beschrieben (wer hat welches Problem, warum wichtig).
- [ ] **Scope** ist abgegrenzt: In Scope / Out of Scope genannt.
- [ ] **Acceptance Criteria** liegen vor, idealerweise in Given/When/Then (Gherkin).
- [ ] **Trigger** sind angekreuzt (UI, Security, CI/CD, XR, Learning, etc.) — siehe Ticket-Template.
- [ ] **Required Collaborators** sind abgeleitet (z. B. UI → A11y; Security → ARCH).
- [ ] **Größe** ist so, dass das Ticket in einem Sprint erledigt werden kann (ggf. aufteilen).
- [ ] **Abhängigkeiten** sind bekannt und entweder erledigt oder im Program Board eingetragen; es gibt keinen stillen Blocker.

---

## Zusätzlich bei technischen/architektonischen Themen

- [ ] **Schnittstellen/Contracts** sind geklärt oder in einem ADR/Spike festgehalten (wenn das Ticket andere Teams berührt).
- [ ] **NFR-Relevanz** (Performance, Security, A11y) ist berücksichtigt; bei UI-Tickets ist A11y Evidence eingeplant.

---

## Zusätzlich bei Features mit Product-Impact

- [ ] **Product Owner** hat das Ticket priorisiert und freigegeben.
- [ ] **Rückfragen** aus Refinement sind geklärt (keine offenen „TBD“, die die Umsetzung blockieren).

---

## Was passiert, wenn DoR nicht erfüllt ist?

- Das Ticket **bleibt im Backlog** und wird im Refinement nachgeschärft.
- Es wird **nicht** in den Sprint gezogen, um „Blocker im Sprint“ zu vermeiden.
- Bei Agenten-Arbeit: Bevor ein Agent an einem Ticket arbeitet, prüft die Rolle (z. B. PO oder SM) die DoR-Checkliste; fehlt etwas, wird zuerst das Ticket ergänzt.

---

## Bezug zu anderen Dokumenten

- **Ticket-Template:** `Plattform/ticket-template/ticket-template-agentic.md`
- **Team-Charter:** Definition of **Done** (DoD) gilt beim Abschließen; DoR gilt beim **Start**.
- **SAFe Leadership Charter:** Kein Commitment ohne klaren Scope und bekannte Abhängigkeiten — DoR setzt das auf Ticket-Ebene um.

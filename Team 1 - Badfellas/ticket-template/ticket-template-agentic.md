# Ticket Template (Agentic Scrum)

**Projektunabhängig.** Für neue Tickets dieses Template als Vorlage nutzen.

## Title
<kurz und eindeutig>

## Problem / Value
- Wer hat welches Problem, und warum ist das wichtig?

## Scope
### In scope
- …

### Out of scope
- …

## Acceptance Criteria (Given/When/Then)
1) Given … When … Then …
2) …

## Triggers (check all that apply)
- [ ] UI/Frontend
- [ ] Forms/Dialogs/Navigation/Routing/Tables
- [ ] Security/Privacy (PII/Auth/Secrets)
- [ ] CI/CD/Deployment/Infra/Observability
- [ ] XR/Rendering/Input/Platform
- [ ] Learning/Assessment/Telemetry

## Required Collaborators (auto by trigger)
- UI → FE/A11y
- Security → ARCH
- Scope/AC unclear → REQ
- CI/CD → SRE
- XR → TD-XR
- Learning → Pädagoge + Game Designer

## Deliverables (Artifacts)
- [ ] Code PR
- [ ] Tests (Unit/Integration/E2E as needed)
- [ ] Evidence (CI run + report/notes)
- [ ] Docs/ADR (if needed)

## Definition of Done (DoD)
- CI green (lint/typecheck/tests/scans)
- Review approvals
- Evidence filled
- A11y policy v2 met (if UI-trigger)
- Threat model light / ADR (if security/decision-trigger)
- Rollback note (if release-relevant)

## Evidence (to paste at completion)
- PR link:
- CI run:
- A11y evidence (if UI-trigger):
- Security evidence (if security-trigger):
- Perf/XR evidence (if XR-trigger):
- Learning evidence (if learning-trigger): mastery criteria updated + measurement plan

## Notes / Open Questions
- …

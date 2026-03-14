# NFR-007: Test Coverage

**Typ:** Non-Functional Requirement (Architekturgate)  
**Verantwortung:** System Architect (Angela Merkel)  
**Quelle:** Vertragliche Qualitätsanforderungen

## Anforderung

Das System **MUSS** eine automatisierte Testabdeckung von **mindestens 80 %** aufweisen.

- Metrik: üblicherweise **Line Coverage** (oder vereinbart: Statements/Branches) auf Codebasis Monorepo bzw. pro relevanter App.
- Die **exakte Coverage-Metrik** ist im Sprint-Report auszuweisen (z. B. als Tabelle pro Workspace oder aggregiert).
- Vitest (oder vereinbarter Test-Runner) läuft in der Pipeline; Coverage-Report ist Artefakt bzw. in der Pipeline einsehbar.

## Verifizierung

- [ ] Coverage-Messung in allen relevanten Apps aktiv (z. B. `npm run test:coverage`)
- [ ] Mindestens 80 % Line Coverage erreicht (oder vereinbarte Ausnahmen dokumentiert)
- [ ] Aktuelle Metrik im Sprint-Report dokumentiert

## Referenz im Sprint-Report

Siehe **PI1_Sprint1_Status.md** → Abschnitt „Architekturgates (NFR)“.

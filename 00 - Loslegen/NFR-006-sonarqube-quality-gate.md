# NFR-006: SonarQube Quality Gate

**Typ:** Non-Functional Requirement (Architekturgate)  
**Verantwortung:** System Architect (Angela Merkel)  
**Quelle:** Vertragliche Qualitätsanforderungen

## Anforderung

Der Code **MUSS** ein statisches SonarQube-Gate mit der Note **"A"** (Technical Debt < 5 %) passieren.

- Der Scan **MUSS** in der CI/CD-Pipeline ausgeführt werden.
- Ohne bestandenes Gate gilt der Sprint/Release **nicht** als "Done" im Sinne der Architekturgate-Prüfung.

## Verifizierung

- [x] SonarCloud-Konfiguration im Repo: `a11y-hub/sonar-project.properties`, `a11y-hub/.github/workflows/ci.yml`
- [ ] SonarCloud aktiviert (Projekt anlegen, `sonar.organization` setzen, `SONAR_TOKEN` in GitHub Secrets)
- [ ] Quality Gate "A" (Technical Debt < 5 %) in SonarCloud konfiguriert und bestanden
- [ ] Letzter Scan für den aktuellen Stand dokumentiert (z. B. im Sprint-Report oder als Artefakt)

## Setup

Siehe **a11y-hub/docs/NFR-006-007-Setup.md**.

## Referenz im Sprint-Report

Siehe **PI1_Sprint1_Status.md** → Abschnitt „Architekturgates (NFR)“.

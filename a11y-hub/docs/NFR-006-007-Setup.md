# NFR-006 & NFR-007: SonarCloud + Coverage — Setup

**Stand:** CI-Workflow und SonarCloud-Konfiguration sind im Repo; Aktivierung erfordert SonarCloud-Account und GitHub-Integration.

---

## Umgesetzt

- **Coverage:** Vitest mit LCOV-Reporter in `apps/identity` und `apps/a11y-match`.  
  - `npm run test:coverage` (pro App oder `npm run test:coverage` im Root für alle Workspaces).  
  - Ausgabe: `coverage/lcov.info` (für Sonar) sowie `text`, `html`, `text-summary`.
- **Identity:** Integrationstests (Register, Login, Validierung); **Coverage ~84 %** (Lines).
- **A11y-Match:** Integrationstests (Marktplatz, Profile, Projekte, Webhook, NFR-Coverage-Suite); **Coverage ≥ 80 %** (Lines). Thresholds in `apps/a11y-match/vitest.config.ts` aktiv (lines/functions/statements 80 %, branches 50 %).
- **CI:** `.github/workflows/ci.yml` — Build, Test+Coverage, SonarCloud-Scan (bei Push/PR auf main/master).
- **Sonar:** `sonar-project.properties` im Repo-Root mit Quellen, Exclusions und LCOV-Pfaden.

---

## SonarCloud aktivieren (NFR-006)

**Schritt für Schritt:** `00 - Loslegen/SONARCLOUD_DURCHGEHEN.md`. Kurz:

1. **Projekt auf [sonarcloud.io](https://sonarcloud.io)** anlegen (GitHub-Repo verbinden).
2. **Organisation** notieren; in `sonar-project.properties` eintragen:
   - `sonar.organization=eure-org` (z. B. euer GitHub-Username oder Org-Name).
3. **Token:** In SonarCloud unter *My Account → Security* einen Token erzeugen.
4. **GitHub:** Im Repo unter *Settings → Secrets and variables → Actions* einen Secret anlegen:
   - Name: `SONAR_TOKEN`  
   - Wert: der SonarCloud-Token.
5. **Repository-Variable** `SONARCLOUD_ENABLED` = `true` setzen (Settings → Variables). Ohne diese Variable bleibt der SonarCloud-Job deaktiviert und die CI grün (kein Block für Feature-Arbeit).
6. Bei **Push/PR** auf `main`/`master` läuft die CI inkl. SonarCloud-Scan.
7. **Quality Gate:** In SonarCloud das Quality Gate auf Note **„A“** (Technical Debt < 5 %) stellen (oder das voreingestellte Gate nutzen, sofern es den Anforderungen entspricht).

---

## Coverage 80 % (NFR-007)

- **Identity:** Erfüllt (aktuell >80 % Lines).
- **A11y-Match:** Erfüllt (≥ 80 % Lines). Zusätzliche Tests in `tests/nfr-coverage.integration.test.ts` (Webhook, Profiles, Projects, Marketplace). `vitest.config.ts`: `coverage.thresholds` lines/functions/statements 80 %, branches 50 %; `src/server.ts` von Coverage ausgenommen.

---

## Referenzen

- NFR-006: `00 - Loslegen/NFR-006-sonarqube-quality-gate.md`
- NFR-007: `00 - Loslegen/NFR-007-test-coverage.md`
- Sprint-Report: `00 - Loslegen/PI1_Sprint1_Status.md` (Architekturgates-Tabelle)

# SonarCloud durchgehen — Schritt für Schritt

Einmaliges Setup. Danach läuft der Scan bei jedem Push/PR automatisch (wenn aktiviert).

---

## Voraussetzung im Repo (bereits erledigt)

- `a11y-hub/.github/workflows/ci.yml` — Job **sonarcloud** läuft nur, wenn `SONARCLOUD_ENABLED=true` und `SONAR_TOKEN` gesetzt sind.
- `a11y-hub/sonar-project.properties` — Quellen, Exclusions, LCOV-Pfade (Identity + a11y-match).  
- **Du musst nur noch:** Organisation eintragen + Projekt anlegen + Token + Variable setzen.

---

## Schritt 1: SonarCloud-Projekt anlegen

1. **https://sonarcloud.io** öffnen und mit **GitHub** anmelden (Login mit deinem GitHub-Account).
2. Klick auf **„Analyze new project“** (oder „+“ / „Add new project“).
3. **Organization** wählen (oder eine neue anlegen).  
   - Wenn du eine neue Org anlegst: Name merken, z. B. dein GitHub-Username oder `a11y-hub`.
4. **Repository** auswählen: das Repo, in dem `a11y-hub` liegt (also das Repo mit dem Monorepo).
5. **Project key** wird oft automatisch gesetzt (z. B. `org-name_repo-name`).  
   - Unser Repo erwartet **`sonar.projectKey=a11y-hub`**. Wenn SonarCloud einen anderen Key vergibt, musst du in `sonar-project.properties` die Zeile `sonar.projectKey=...` anpassen (oder in SonarCloud den Key auf `a11y-hub` setzen, falls möglich).
6. Nach dem Anlegen siehst du die **Organization** (z. B. in der URL oder unter „My account“). Diese brauchst du für Schritt 2.

---

## Schritt 2: Organisation im Repo eintragen

1. Öffne **`a11y-hub/sonar-project.properties`** (im Monorepo-Root).
2. Ersetze die Zeile  
   `sonar.organization=your-org`  
   durch deine echte Organisation, z. B.:  
   `sonar.organization=dein-github-username`  
   (oder der Name der SonarCloud-Organisation, z. B. `a11y-hub`).
3. Speichern und committen (damit die CI den richtigen Wert nutzt).

---

## Schritt 3: Token erzeugen

1. In SonarCloud: **My Account** (Profil-Icon oben rechts) → **Security** (oder **Generate Tokens**).
2. **Generate Token** — Name z. B. `a11y-hub-github`.
3. Token **kopieren** und sicher aufbewahren (er wird nur einmal angezeigt).

---

## Schritt 4: Secret und Variable in GitHub setzen

1. **GitHub** → dein **Repository** → **Settings** → **Secrets and variables** → **Actions**.
2. **Repository secrets:**
   - **New repository secret**
   - Name: `SONAR_TOKEN`
   - Value: den kopierten SonarCloud-Token  
   → **Add secret**
3. **Repository variables:**
   - Tab **Variables** → **New repository variable**
   - Name: `SONARCLOUD_ENABLED`
   - Value: `true`  
   → **Add variable**

Ohne `SONARCLOUD_ENABLED=true` bleibt der SonarCloud-Job in der CI aus (grüne Pipeline ohne Scan).

---

## Schritt 5: Ersten Lauf auslösen

1. **Push** auf `main` oder `master` (z. B. den Commit mit der angepassten `sonar.organization`).
2. Unter **Actions** den neuesten Workflow-Lauf öffnen.
3. Der Job **sonarcloud** sollte erscheinen und durchlaufen (Build, Coverage Identity + a11y-match, dann SonarCloud-Scan).
4. Bei Fehlern: Log des **sonarcloud**-Jobs prüfen (z. B. „project key already exists“, „organization not found“ → Schritt 1/2 prüfen).

---

## Schritt 6: Quality Gate prüfen

1. Auf **sonarcloud.io** das Projekt **a11y-hub** (oder den von SonarCloud vergebenen Namen) öffnen.
2. Unter **Quality Gate** prüfen: Ziel ist **Note „A“** und **Technical Debt < 5 %** (NFR-006).
3. Falls das Standard-Gate anders ist: in SonarCloud **Quality Gates** anpassen oder ein eigenes Gate mit diesen Kriterien nutzen.
4. **System Architect** kann NFR-006 nach erfolgreichem ersten Scan als erfüllt abhaken.

---

## Kurz-Checkliste

| Schritt | Was | Wo |
|--------|-----|-----|
| 1 | Projekt anlegen, Repo verbinden | sonarcloud.io |
| 2 | `sonar.organization=<deine-org>` | `a11y-hub/sonar-project.properties` |
| 3 | Token erzeugen | SonarCloud → My Account → Security |
| 4a | Secret `SONAR_TOKEN` | GitHub Repo → Settings → Secrets and variables → Actions |
| 4b | Variable `SONARCLOUD_ENABLED` = `true` | GitHub Repo → Settings → Variables |
| 5 | Push, CI-Lauf prüfen | GitHub Actions |
| 6 | Quality Gate „A“ prüfen | sonarcloud.io |

---

## Häufige Fehler

- **„Organization not found“** → Schritt 2: Organisation in `sonar-project.properties` exakt so eintragen wie in SonarCloud (Groß-/Kleinschreibung).
- **„Project key already exists“** → In SonarCloud ist bereits ein Projekt mit diesem Key; entweder anderes Repo verknüpfen oder in den Properties einen anderen `sonar.projectKey` verwenden (dann in SonarCloud neues Projekt mit diesem Key anlegen).
- **SonarCloud-Job erscheint nicht** → Variable `SONARCLOUD_ENABLED` auf `true` gesetzt? (Nur dann läuft der Job.)
- **Coverage 0 % in Sonar** → CI erzeugt LCOV unter `apps/identity/coverage/` und `apps/a11y-match/coverage/`; Pfade stehen in `sonar-project.properties`. Wenn die Jobs „Test + Coverage“ im sonarcloud-Job grün sind, sollte die Datei da sein.

Wenn du magst, können wir einen konkreten Schritt (z. B. 2 oder 4) mit deinen echten Werten durchgehen (Org-Name, Repo-URL).

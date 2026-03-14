# GitHub-Repo anlegen und ersten Push machen

Das Projekt liegt lokal unter `Plattform` und hat bereits einen **ersten Git-Commit**. Damit SonarCloud das Repo sieht, muss es auf GitHub existieren.

---

## Schritt 1: Neues Repository auf GitHub anlegen

1. **https://github.com/new** öffnen (oder: GitHub → „+" → „New repository").
2. **Owner:** Deine Organisation wählen (z. B. **Falko**, wie in SonarCloud).
3. **Repository name:** z. B. `a11y-hub` oder `plattform`.
4. **Public** oder **Private** nach Bedarf.
5. **Wichtig:** Keine README, .gitignore oder License hinzufügen (wir haben schon einen Commit).
6. Auf **Create repository** klicken.
7. Die angezeigte **URL** kopieren, z. B.:
   - `https://github.com/Falko/a11y-hub.git`  
   - oder `git@github.com:Falko/a11y-hub.git` (SSH).

---

## Schritt 2: Remote hinzufügen und pushen

Im Terminal (im Ordner **Plattform**):

```bash
cd "/Users/falkomelz/Dokumente (Lokal)/Cursor/Plattform"

# Remote hinzufügen (URL durch deine ersetzen!)
git remote add origin https://github.com/Falko/a11y-hub.git

# Branch heißt bereits main; ersten Push
git push -u origin main
```

Falls dein Standard-Branch `master` heißt: vorher `git branch -M main` ausführen, dann `git push -u origin main`.

---

## Schritt 3: SonarCloud mit dem Repo verbinden

1. **https://sonarcloud.io** → „Analyze new project".
2. Organisation **Falko** (oder die, in der du das Repo angelegt hast) wählen.
3. In der Liste solltest du **a11y-hub** (bzw. den gewählten Repo-Namen) sehen → auswählen und Analyse starten.
4. Danach: **SONAR_TOKEN** erzeugen, in GitHub unter **Settings → Secrets and variables → Actions** eintragen (Secret `SONAR_TOKEN`, Variable `SONARCLOUD_ENABLED=true`). Siehe **SONARCLOUD_DURCHGEHEN.md**.

---

**Falls das Repo in SonarCloud nicht erscheint:** „Don't see your repo? Check your GitHub app configuration." → Auf GitHub unter **Settings → Applications** die SonarCloud-App für die richtige Organisation / das Repo freigeben.

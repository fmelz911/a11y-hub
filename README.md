# A11y Hub — Plattform

Barrierefreiheits-Plattform (Trust Center, Projektbörse, Marktplatz, Tech Guide, Foren).  
PI 1 abgeschlossen; SonarCloud + Demo-Vertical-Slice siehe `00 - Loslegen/`.

## Struktur

| Ordner | Inhalt |
|--------|--------|
| **00 - Loslegen/** | Backlog, Sprint-Status, NFR, Prozess, SonarCloud-Anleitung |
| **a11y-hub/** | Monorepo: Identity, a11y-match, a11y-tech-guide, events, Match-UI |
| **Projekt-Doku/, SAFe Leadership/, Team 1–3/** | Charter, Rollen, Ticket-Vorlagen |

## Schnellstart

- **Planung:** `00 - Loslegen/README.md` → `PI1_Sprint3_Status.md`
- **Code:** `a11y-hub/README.md`; Apps starten aus `a11y-hub` (npm workspaces)
- **Demo:** `00 - Loslegen/DEMO_VERTICAL_SLICE.md`

## GitHub

Repo auf GitHub anlegen (z. B. Organisation „Falko“), dann:

```bash
cd "Dokumente (Lokal)/Cursor/Plattform"
git remote add origin https://github.com/Falko/a11y-hub.git   # URL anpassen
git branch -M main
git push -u origin main
```

SonarCloud: Projekt mit diesem Repo verbinden → `00 - Loslegen/SONARCLOUD_DURCHGEHEN.md`.

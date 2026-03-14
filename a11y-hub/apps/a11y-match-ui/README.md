# A11y Match — Frontend (Rockstars)

UI für **Trust Center**, **Projektbörse** und **Marktplatz** (B2B-Matchmaking).  
**WCAG 2.2 AAA**-orientiert; UI Quality Gates und A11y Evidence Template gelten für alle Änderungen.

## Voraussetzung

- **Identity** (Port 3001) und **A11y Match** (Port 3003) laufen.
- Gleicher `JWT_SECRET` in beiden Backends.

## Starten

```bash
# Aus Monorepo-Root
npm run dev:match-ui

# Oder aus diesem Ordner
npm install && npm run dev
```

Frontend: **http://localhost:5174**  
Login über Identity; danach Trust Center, Projektbörse, Marktplatz.

## Proxy (Vite)

- `/api` → A11y Match (3003)
- `/auth-api` → Identity (3001)

## A11y (UI Quality Gates)

- **Skip-Link:** „Zum Hauptinhalt springen“ (sichtbar beim Fokus).
- **Semantik:** `main`, `nav`, `section`, `h1`–`h3`, `label`/`input`, `aria-live` für dynamische Meldungen.
- **Fokus:** `:focus-visible` mit sichtbarem Ring.
- **Keyboard:** Alle Aktionen per Tastatur erreichbar.

Vor jedem PR: **A11y Evidence Template** ausfüllen (Auto-Audit, Keyboard, Screenreader); siehe `00 - Loslegen/UI_QUALITY_GATES.md` und `A11Y_EVIDENCE_TEMPLATE.md`.

## Referenzen

- Backend: `apps/a11y-match`, `apps/identity`
- Nächste Schritte: `00 - Loslegen/NAECHSTE_SCHRITTE_A11Y_MATCH.md`

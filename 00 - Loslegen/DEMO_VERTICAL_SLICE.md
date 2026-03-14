# Demo: Vertical Slice — Marktplatz-Kauf (Slice 1)

Ein verbindlicher End-zu-End-Flow für Demos und Abnahme. **Stand:** PI 1 Sprint 3.

---

## Slice 1: Nutzer kauft auf dem Marktplatz

**Ablauf:** Registrierung (Identity) → Login → Match-UI → Produkt wählen → Stripe Checkout → Erfolg → „Meine Bestellungen“.

---

## Vor dem Demo-Start

### 1. Apps starten (Reihenfolge egal, alle müssen laufen)

| App | Befehl (aus `a11y-hub`) | Port / URL |
|-----|-------------------------|------------|
| Identity | `npm run dev --workspace=@a11y-hub/identity` (oder wie im Repo) | z. B. 3001 |
| A11y Match | `npm run dev --workspace=@a11y-hub/a11y-match` | z. B. 3003 |
| Match-UI (Frontend) | `npm run dev:match-ui` | http://localhost:5174 |
| Events (optional, für Order.Completed) | `npm run dev --workspace=@a11y-hub/events` | z. B. 3002 |

**Hinweis:** Identity und a11y-match müssen denselben `JWT_SECRET` nutzen. Siehe PLATTFORM_GUIDE.md § 5.

### 2. Umgebungsvariablen (Mindest-Set für Demo)

- **Identity:** `JWT_SECRET` (gleich wie in a11y-match).
- **a11y-match:** `JWT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (Stripe Test-Keys); optional `EVENTS_URL` für Events-Service.
- **a11y-match-ui:** `VITE_STRIPE_PUBLISHABLE_KEY` (Stripe Test-Key) für Checkout.

### 3. Seed-Daten

- Mindestens **ein veröffentlichtes Produkt** im Marktplatz (z. B. per API oder Seed-Skript anlegen; Verkäufer-Profil mit Trust-Status „Verified“, damit Produkte sichtbar sind).

---

## Demo-Schritte (manuell)

1. **Registrierung:** In Match-UI (oder direkt Identity) Account anlegen (z. B. Auftraggeber/Experte).
2. **Login:** Einloggen → „Eingeloggt als …“ sichtbar.
3. **Marktplatz:** Zur Marktplatz-Seite, Produkt auswählen.
4. **Kaufen:** „Kaufen“ → Stripe Checkout (Test-Karte z. B. `4242 4242 4242 4242`) → abschließen.
5. **Erfolg:** Erfolgsansicht mit Order-Status; „Meine Bestellungen“ zeigt die Bestellung.

---

## Referenzen

- **Features/APIs/Env:** PLATTFORM_GUIDE.md  
- **Weitere Slices:** NAECHSTE_SCHRITTE_PLATTFORM.md (Abschnitt „Demo: Vertical Slice“)  
- **Sprint:** PI1_Sprint3_Status.md  

**Letzte Aktualisierung:** PI 1 Sprint 3.

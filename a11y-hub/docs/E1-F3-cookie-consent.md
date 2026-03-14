# E1-F3: Cookie & Consent (DSGVO)

**Team:** Badfellas  
**Epic:** Identity & Event-Backbone

## Anforderung

- Cookie-Banner / Consent-Erfassung.
- **Keine Third-Party-Tracker ohne Consent.**
- Erfassung und Speicherung der Einwilligung (Nachweis DSGVO).

## Umgesetzt (Identity)

- **POST /api/v1/consent** — Consent speichern (necessary, preferences, statistics, marketing).  
  - Optional: **consentToken** (UUID, z. B. aus Cookie) für anonyme Nutzer.  
  - Optional: **Authorization: Bearer &lt;JWT&gt;** zur Verknüpfung mit User.
- **GET /api/v1/consent** — Aktueller Consent (Query `?consentToken=` oder JWT).
- Persistenz: Tabelle **consent** in Identity-DB (user_id und/oder consent_token, Zeitstempel).

## Frontend-Hinweis

- Beim ersten Besuch: Banner anzeigen, Nutzer wählt Kategorien; **POST /consent** aufrufen.
- Antwort enthält ggf. **consentToken** → als Cookie (z. B. `a11y_consent`) setzen für spätere Abfrage.
- **GET /consent?consentToken=...** oder mit JWT für eingeloggte Nutzer.
- Third-Party-Skripte (Analytics, Marketing) **nur** laden, wenn Consent für die jeweilige Kategorie (statistics/marketing) vorliegt.

## Referenz

- Identity: `apps/identity/src/routes/consent.ts`, `apps/identity/src/db/store.ts` (saveConsent, getConsentByUserId, getConsentByToken).

# ADR-004: Projektbörse (A11y Match)

**Projekt:** A11y Hub  
**ADR-Nr.:** 004  
**Status:** Angenommen  
**Datum:** 2025-03-12  
**Entscheider:** System Architect (ART), Team Rockstars

---

## Kontext

Auftraggeber sollen A11y-Projekte ausschreiben, Experten sich bewerben. Bewerbungen pro Monat sind nach Monetarisierungs-Tier begrenzt; bei Annahme wird eine Maklergebühr berechnet. Nur verifizierte Experten dürfen sich bewerben (AFO-808).

---

## Entscheidung

- **Projekte:** Von Auftraggebern (accountType=Auftraggeber) erstellbar; Titel, Beschreibung, optional Budget (min/max), Deadline. Status: open → bei Annahme einer Bewerbung „assigned“, optional „closed“.
- **Bewerbungen:** Nur Experten mit Profil und trustStatus=Verified (AFO-808). Pro Projekt nur eine Bewerbung pro Experte. AFO-204: Monatslimit nach Tier (Free: 3, Premium: 10).
- **Annahme/Abgabe:** Nur Projekt-Inhaber (Auftraggeber) kann Bewerbungen annehmen oder ablehnen. Bei Annahme: Projekt-Status → assigned, Maklergebühr berechnet (AFO-401), z. B. 10 % des Projekt-Budgets (budgetMax bzw. budgetMin), in application.brokerFeeAmount gespeichert.
- **Profil:** monetizationTier (Free, Premium) im Profile; PATCH /profiles/me zum Setzen.

---

## API (Kurz)

| Methode | Pfad | Rolle | Beschreibung |
|---------|------|--------|--------------|
| GET | /api/v1/projects | — | Liste (optional: createdBy, status) |
| GET | /api/v1/projects/:id | — | Detail |
| POST | /api/v1/projects | Auftraggeber | Ausschreibung anlegen (AFO-201) |
| GET | /api/v1/projects/:id/applications | JWT | Bewerbungen (Inhaber: alle; Experte: eigene) |
| POST | /api/v1/projects/:id/applications | Experte (Verified) | Bewerben (AFO-203, AFO-204) |
| GET | /api/v1/applications/:id | JWT | Detail (Inhaber oder Antragsteller) |
| PATCH | /api/v1/applications/:id/status | Auftraggeber | accepted/rejected, AFO-401 |
| PATCH | /api/v1/profiles/me | JWT | z. B. monetizationTier (Free/Premium) |

---

## Referenzen

- AFO-201, AFO-203, AFO-204, AFO-401, AFO-808
- ERSTER_PI_BACKLOG Epic 2

# ADR-002: Trust Center Contract (A11y Match)

**Projekt:** A11y Hub  
**ADR-Nr.:** 002  
**Status:** Angenommen  
**Datum:** 2025-03-12  
**Entscheider:** System Architect (ART), Team Rockstars

---

## Kontext

Experten (accountType=Experte) müssen verifiziert werden, bevor sie kostenpflichtige Produkte anbieten oder in der Projektbörse sichtbar sind. Das Trust Center (Rockstars) verwaltet Erfahrungslevel, Verifizierungsdokumente und Status (Pending/Verified/Rejected). Identity liefert Nutzer; A11y Match liefert Profile und Trust-Status.

---

## Entscheidung

- **Profile** leben in A11y Match (apps/a11y-match); Identity speichert keine Erfahrungslevel oder Trust-Status.
- **Erfahrungslevel** (Junior, Senior, Professional) ist bei Profilerstellung Pflicht (AFO-801).
- **Trust-Status:** Pending → Upload Nachweis (ab Professional Pflicht, AFO-803) → Reviewer setzt Verified oder Rejected. Bei Rejected: Dokument physisch löschen (TTL Deletion).
- **can-monetize:** Marktplatz/Projektbörse rufen `GET /api/v1/profiles/me/can-monetize` (mit JWT) auf; nur bei `trustStatus === Verified` darf monetarisiert werden (TC-810-1).
- **Projektbörse Filter:** `GET /api/v1/profiles?trustStatus=Verified` liefert nur verifizierte Profile (AFO-808).

---

## API (Kurz)

| Methode | Pfad | Auth | Beschreibung |
|---------|------|------|--------------|
| POST | /api/v1/profiles | JWT (Experte) | Profil anlegen, experienceLevel Pflicht |
| GET | /api/v1/profiles/me | JWT | Eigenes Profil |
| GET | /api/v1/profiles/me/can-monetize | JWT | TC-810-1: darf Nutzer kostenpflichtig anbieten? |
| GET | /api/v1/profiles?trustStatus=Verified | — | Liste für Projektbörse (AFO-808) |
| POST | /api/v1/profiles/me/verification | JWT | Dokument hochladen (multipart) |
| PATCH | /api/v1/profiles/:id/trust-status | X-Reviewer-Secret | Verified oder Rejected setzen |

---

## Referenzen

- AFO-801, AFO-803, AFO-805, AFO-808, TC-810-1
- docs/bdd/TC-810-1-verkaufsblockade.md

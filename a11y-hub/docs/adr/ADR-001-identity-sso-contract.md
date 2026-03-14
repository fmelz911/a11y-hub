# ADR-001: Identity/SSO-Contract

**Projekt:** A11y Hub  
**ADR-Nr.:** 001  
**Status:** Angenommen  
**Datum:** 2025-03-12  
**Entscheider:** System Architect (ART), Team Badfellas (Lead)

---

## Kontext

Rockstars (A11y Match) und Snacks (A11y Tech Guide) brauchen ein gemeinsames Identity-System: Registrierung, Accounttypen, später Auth für alle Oberflächen. Ohne einen verbindlichen Contract entstehen Abweichungen und Doppelarbeit. Dieses ADR definiert den minimalen Identity-Contract für PI 1.

---

## Entscheidungsfrage

Wie sehen Accounttypen, Registrierungs-API und Identitäts-Events aus, damit Rockstars und Snacks anbinden können?

---

## Optionen (kurz)

| Option | Kurzbeschreibung | Pro | Contra |
|--------|------------------|-----|--------|
| A | Eigenes Identity-Modul (Fastify/Node), REST, eigene DB | Volle Kontrolle, DDD-tauglich, kein Vendor-Lock-in | Eigenentwicklung Auth-Logik |
| B | Auth0/Clerk o. Ä. als Identity-Provider | Schnell, OAuth/SAML out of the box | Kosten, weniger Kontrolle über Accounttypen/Events |
| C | Keycloak self-hosted | Open Source, Standard-Protokolle | Betriebsaufwand, ggf. Overkill für Start |

---

## Entscheidung

**Gewählte Option:** A (eigenes Identity-Modul), mit klarer Schnittstelle und Event-Contract. Später kann ein externer IdP vor die gleiche API gehängt werden (Option B/C als Erweiterung).

**Begründung (kurz):** Vision verlangt strikte Accounttypen (Auftraggeber, Experte, Influencer, Endnutzer) und Event-Integration; eigenes Modul erlaubt exakte Steuerung und Event-First. Einfacher Einstieg ohne Vendor-Bindung.

---

## Contract (verbindlich für Consumer)

### Accounttypen (Enum)

| Wert | Bedeutung |
|------|-----------|
| `Auftraggeber` | Kunde/B2B, schreibt Projekte aus |
| `Experte` | A11y-Experte, bewirbt sich, kann verifiziert werden |
| `Influencer` | (reserviert) |
| `Endnutzer` | B2C, nutzt Tech Guide / Spiele-Datenbank |

Jeder Account hat genau einen primären Typ.

### Registrierung (POST)

- **Endpoint:** `POST /api/v1/accounts/register`
- **Body (JSON):**
  - `email` (string, erforderlich)
  - `password` (string, erforderlich, wird serverseitig gehasht)
  - `accountType` (enum: siehe oben)
  - `displayName` (string, optional)
- **Response 201:** `{ "id": "uuid", "email": "...", "accountType": "...", "createdAt": "ISO8601" }`
- **Response 400:** Validierungsfehler (z. B. E-Mail bereits vergeben)
- **Events:** Nach erfolgreicher Registrierung wird `identity.user.registered` publiziert (Payload: id, email, accountType, createdAt).

### Auth & Userinfo

- **Login:** `POST /api/v1/auth/login` — Body: `email`, `password`; Response 200: `{ "token": "JWT", "expiresIn": "...", "account": { "id", "email", "accountType", "displayName" } }`.
- **Userinfo (Enabler für alle Apps):** `GET /api/v1/me` — Header: `Authorization: Bearer <JWT>`. Response 200: `{ "id", "email", "accountType", "displayName" }`. 401 bei fehlendem/ungültigem Token. Ermöglicht „Eingeloggt als …“ ohne eigenen Profil-Service.

### Events (für Event-Broker)

- **identity.user.registered** — wenn neuer Account angelegt wurde.
- Payload (minimal): `{ "userId": "uuid", "email": "...", "accountType": "...", "occurredAt": "ISO8601" }`

---

## Konsequenzen

- Identity-App implementiert diesen Contract; alle Abweichungen erfordern ADR-Update oder neues ADR.
- Rockstars und Snacks bauen gegen diese API (Registrierung + Event); keine direkten DB-Zugriffe auf Identity-Daten.
- Event-Broker (Badfellas) muss `identity.user.registered` ausliefern; Consumer (Rockstars/Snacks) abonnieren nach Bedarf.

---

## Referenzen

- Epic: E1 Identity & Event-Backbone (Badfellas)
- Vision: Projekt-Doku/001 - Plattform (Product-Vision.pdf)
- NFR: Event-Driven (Webhooks/Message Broker)

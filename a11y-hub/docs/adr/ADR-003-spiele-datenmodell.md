# ADR-003: Spiele-Datenmodell (A11y Tech Guide)

**Projekt:** A11y Hub  
**ADR-Nr.:** 003  
**Status:** Angenommen  
**Datum:** 2025-03-12  
**Entscheider:** System Architect (ART), Team Snacks

---

## Kontext

Die B2C-Oberfläche „A11y Tech Guide“ braucht ein Datenmodell für barrierefreie Spiele (digital und analog). Quelle: Seitenstruktur Games_A11y, Projekt-Doku. DRY-Prinzip: Taxonomien kontextsensitiv (Plattform nur bei Videospiel, Spieltyp nur bei Brett/Gesellschaft, Fokus nur bei Kleinkind).

---

## Entscheidung

- **Ressource:** `games` (CPT „spiele“), verwaltet von **apps/a11y-tech-guide** (Snacks).
- **Pflichtfelder:** title, kurzbeschreibung (280–500 Zeichen), medienart (Videospiel | Brett_Gesellschaft | Kleinkind), altersfreigabe (0|6|12|16|18), spielbarkeit_sehen (blind_spielbar | sehrest_benoetigt), bezug_quelle.
- **Taxonomien (terms):** genre, plattform (Videospiel); spieltyp (Brett_Gesellschaft); fokus_kleinkind (Kleinkind); barriere_feature (global). Verknüpfung über game_terms (n:m).
- **Validierung:** Videospiel → mind. 1 Genre + 1 Plattform; Brett_Gesellschaft → mind. 1 Spieltyp; Kleinkind → mind. 1 Fokus.
- **Redaktions-Workflow:** Anlegen = Draft (published_at NULL). Veröffentlichen = POST …/publish setzt published_at. Liste mit `?published=true` nur veröffentlichte Spiele.

---

## API (Kurz)

| Methode | Pfad | Auth | Beschreibung |
|---------|------|------|--------------|
| GET | /api/v1/terms | — | Alle Taxonomien gruppiert |
| GET | /api/v1/terms/by-taxonomy?taxonomy=genre | — | Terms einer Taxonomie |
| GET | /api/v1/games | — | **Facettensuche:** Liste + total (siehe unten) |
| GET | /api/v1/games/:id | — | Detail inkl. terms |
| POST | /api/v1/games | JWT | Anlegen (Draft), body + termIds |
| PATCH | /api/v1/games/:id | JWT | Update |
| POST | /api/v1/games/:id/publish | JWT | Veröffentlichen |

### Facettensuche (GET /api/v1/games) — E3-F4

Query-Parameter (alle optional):

| Parameter | Typ | Beschreibung |
|-----------|-----|--------------|
| medienart | string | Videospiel \| Brett_Gesellschaft \| Kleinkind |
| altersfreigabe | number | 0, 6, 12, 16, 18 |
| spielbarkeit_sehen | string | blind_spielbar \| sehrest_benoetigt |
| published | true | Nur veröffentlichte Spiele |
| termIds | string | Komma-getrennte Term-IDs (Genre, Plattform, Spieltyp, Barriere-Feature, …); Spiel muss **alle** angegebenen Terms haben |
| limit | number | Max. Treffer (Default 50, max 100) |
| offset | number | Paginierung |

Response: `{ games: GameWithTerms[], total: number }`. **total** für ARIA Live-Region („X Ergebnisse“).

---

## Referenzen

- Seitenstruktur Games_A11y (Projekt-Doku)
- ERSTER_PI_BACKLOG Epic 3

# A11y Hub

Modulares Ökosystem nach DDD: Identity & Events (Badfellas), A11y Match B2B (Rockstars), A11y Tech Guide B2C (Snacks).

## Struktur

- `apps/identity` — SSO, Registrierung, Login/JWT, SQLite (Team Badfellas)
- `apps/events` — Event-Broker: POST/GET Events (Badfellas)
- `packages/events-contract` — Event-Schemas für Consumer
- `apps/a11y-match` — B2B (Rockstars): Trust Center, Profile, Projektbörse (Ausschreibungen, Bewerbungen, Tier-Limit, Maklergebühr)
- `apps/a11y-tech-guide` — B2C Spiele (Snacks): CPT „spiele“, Taxonomien, Redaktions-Workflow

## Start

```bash
npm install
# Identity (Port 3001). Erstelle apps/identity/.env mit JWT_SECRET (min. 32 Zeichen).
npm run dev
# Optional: Event-Broker (Port 3002). In Identity .env: EVENT_BROKER_URL=http://localhost:3002
npm run dev:events
```

## ADRs

- [ADR-001 Identity/SSO-Contract](./docs/adr/ADR-001-identity-sso-contract.md)
- [ADR-002 Trust Center Contract](./docs/adr/ADR-002-trust-center-contract.md)
- [ADR-003 Spiele-Datenmodell](./docs/adr/ADR-003-spiele-datenmodell.md)
- [ADR-004 Projektbörse](./docs/adr/ADR-004-projektboerse.md)

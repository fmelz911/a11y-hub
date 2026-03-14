# Marktplatz (A11y Match) — Lokal testen

**Voraussetzung:** Identity (Port 3001) und A11y Match (Port 3003) laufen, gleicher `JWT_SECRET` in beiden `.env`.

---

## 1. Identity + A11y Match starten

```bash
# Terminal 1 – Identity
cd Plattform/a11y-hub/apps/identity
echo 'JWT_SECRET=min-32-char-secret-for-local-dev-only' > .env
npm run dev

# Terminal 2 – A11y Match
cd Plattform/a11y-hub/apps/a11y-match
echo 'JWT_SECRET=min-32-char-secret-for-local-dev-only' > .env
echo 'REVIEWER_SECRET=reviewer-123' >> .env
npm run dev
```

---

## 2. JWT holen (Experte + Profil + optional Verified)

```bash
# Registrieren (Experte)
curl -s -X POST http://localhost:3001/api/v1/accounts/register \
  -H "Content-Type: application/json" \
  -d '{"email":"seller@example.com","password":"securepass123","accountType":"Experte"}'

# Login → JWT in Response speichern
JWT=$(curl -s -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"seller@example.com","password":"securepass123"}' | jq -r .token)
echo $JWT
```

Profil anlegen (für Produkte nötig):

```bash
curl -s -X POST http://localhost:3003/api/v1/profiles \
  -H "Authorization: Bearer $JWT" \
  -H "Content-Type: application/json" \
  -d '{"experienceLevel":"Senior"}'
```

Optional: Verifizierung setzen (für Publish), per Reviewer:

```bash
# Profil-ID aus GET /profiles/me holen, dann:
curl -s -X PATCH "http://localhost:3003/api/v1/profiles/MEINE_PROFIL_ID/trust-status" \
  -H "X-Reviewer-Secret: reviewer-123" \
  -H "Content-Type: application/json" \
  -d '{"trustStatus":"Verified"}'
```

---

## 3. Marktplatz-Endpunkte (curl)

**Produkte auflisten (öffentlich):**

```bash
curl -s http://localhost:3003/api/v1/products
```

**Produkt anlegen (Draft):**

```bash
curl -s -X POST http://localhost:3003/api/v1/products \
  -H "Authorization: Bearer $JWT" \
  -H "Content-Type: application/json" \
  -d '{"title":"A11y Masterclass","description":"Grundlagen Barrierefreiheit","productType":"course","priceCents":49900}'
```

**Eigene Produkte (inkl. Draft):**

```bash
curl -s http://localhost:3003/api/v1/products/me -H "Authorization: Bearer $JWT"
```

**Produkt veröffentlichen (nur wenn Verified — TC-810-1):**

```bash
curl -s -X POST "http://localhost:3003/api/v1/products/PRODUKT_ID/publish" \
  -H "Authorization: Bearer $JWT"
# Ohne Verified: 403 + Meldung „Monetarisierung erfordert Verified-Status“
```

**Kauf einleiten (anderer User als Käufer):**

Zweiten User anlegen, JWT2 holen, dann:

```bash
curl -s -X POST "http://localhost:3003/api/v1/products/PRODUKT_ID/purchase" \
  -H "Authorization: Bearer $JWT2"
```

**Meine Bestellungen:**

```bash
curl -s http://localhost:3003/api/v1/orders/me -H "Authorization: Bearer $JWT"
```

---

## 4. Automatisches Test-Skript (optional)

Siehe `Plattform/a11y-hub/apps/a11y-match/scripts/test-marketplace.sh` — setzt voraus, dass Identity + Match laufen und `jq` installiert ist.

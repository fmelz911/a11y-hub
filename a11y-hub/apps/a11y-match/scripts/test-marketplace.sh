#!/usr/bin/env bash
# Marktplatz-Smoke-Test: Identity (3001) + A11y Match (3003) müssen laufen.
# Benötigt: jq
set -e
BASE_IDENTITY="${BASE_IDENTITY:-http://localhost:3001}"
BASE_MATCH="${BASE_MATCH:-http://localhost:3003}"
EMAIL="marketplace-test-$(date +%s)@example.com"
PASS="securepass123"

echo "Registrierung: $EMAIL"
curl -sf -X POST "$BASE_IDENTITY/api/v1/accounts/register" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASS\",\"accountType\":\"Experte\"}"

JWT=$(curl -sf -X POST "$BASE_IDENTITY/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASS\"}" | jq -r .token)
[ -n "$JWT" ] && [ "$JWT" != "null" ] || { echo "Login fehlgeschlagen"; exit 1; }

echo "Profil anlegen"
curl -sf -X POST "$BASE_MATCH/api/v1/profiles" \
  -H "Authorization: Bearer $JWT" \
  -H "Content-Type: application/json" \
  -d '{"experienceLevel":"Senior"}'

echo "Produkt anlegen (Draft)"
PRODUCT=$(curl -sf -X POST "$BASE_MATCH/api/v1/products" \
  -H "Authorization: Bearer $JWT" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test-Kurs","description":"Beschreibung","productType":"course","priceCents":9900}')
PRODUCT_ID=$(echo "$PRODUCT" | jq -r .id)
echo "Produkt-ID: $PRODUCT_ID"

echo "Publish ohne Verified → erwarte 403 (TC-810-1)"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_MATCH/api/v1/products/$PRODUCT_ID/publish" \
  -H "Authorization: Bearer $JWT")
[ "$STATUS" = "403" ] && echo "OK: 403 Verkaufsblockade" || { echo "Erwartet 403, erhalten $STATUS"; exit 1; }

echo "GET /products (öffentlich)"
curl -sf "$BASE_MATCH/api/v1/products" | jq -e '.products | length >= 0'

echo "GET /products/me"
curl -sf -H "Authorization: Bearer $JWT" "$BASE_MATCH/api/v1/products/me" | jq -e '.products | length >= 0'

echo "Marktplatz-Smoke-Test OK."

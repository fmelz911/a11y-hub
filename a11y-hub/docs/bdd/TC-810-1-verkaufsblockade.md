# TC-810-1: Verkaufsblockade für nicht verifizierte Nutzer

**Quelle:** Anforderungen Matching_A11y.pdf, Product-Vision  
**Team:** Rockstars (A11y Match)

## BDD-Szenario

```gherkin
Scenario: Veröffentlichung kostenpflichtiger Produkte nur bei Verified
  Given Nutzer A ist als "Experte" registriert
  And Nutzer A hat Erfahrungslevel "Senior"
  And der Trust-Status von Nutzer A ist "Pending Verification"
  When Nutzer A versucht, ein kostenpflichtiges Produkt (z. B. Masterclass 500 €) zu veröffentlichen
  Then MUSS das System die Publikation blockieren
  And das System MUSS eine klare Meldung ausgeben, dass Monetarisierung "Verified" erfordert
```

## Technische Umsetzung

- **Endpoint:** `GET /api/v1/profiles/me/can-monetize` (A11y Match)
- **Response:** `{ "canMonetize": false, "trustStatus": "Pending" }` → Marktplatz/Checkout blockiert Veröffentlichung.
- **Response:** `{ "canMonetize": true, "trustStatus": "Verified" }` → Veröffentlichung erlaubt.

Der Marktplatz (bzw. das Modul „Digital Goods“) muss vor dem Anlegen/Publizieren eines kostenpflichtigen Produkts diesen Endpoint aufrufen und bei `canMonetize === false` die Aktion verweigern.

## Status

- [x] Endpoint implementiert (apps/a11y-match)
- [x] Marktplatz prüft vor Publish: POST /products/:id/publish blockiert mit 403, wenn trustStatus !== Verified (TC-810-1); BDD-Test in tests/marketplace.integration.test.ts

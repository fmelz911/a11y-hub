# Program Board V1 — A11y Hub, PI 1

Übersicht: Wer liefert was, bis wann; Abhängigkeiten; erste Meilensteine. **Aktualisiert nach jedem ART Sync.**

---

## PI-Rahmen (Beispiel)

- **PI-Start:** _________________  
- **PI-Ende:** _________________  
- **Sprint-Länge:** 2 Wochen (empfohlen)  
- **ART-Sync:** wöchentlich (z. B. Donnerstag)

---

## Abhängigkeiten (Dependency Board)

| Von (Team) | An (Team) | Inhalt / Capability | Benötigt bis | Status | Owner | Nächster Schritt |
|------------|-----------|---------------------|---------------|--------|-------|-------------------|
| Badfellas | Rockstars | Identity/SSO (User, Rollen) | Sprint 2 Ende | 🟢 Contract steht (ADR-001); Implementierung läuft | — | Identity-Registrierung nutzbar; Login folgt |
| Badfellas | Snacks | Identity/SSO (User, Rollen) | Sprint 2 Ende | 🟢 wie oben | — | — |
| Badfellas | Rockstars, Snacks | Event-Broker Contract (Schema, Endpoints) | Sprint 3 | 🟡 Schema v1 in events-contract; Broker-App folgt | — | identity.user.registered definiert |
| Rockstars | — | Trust-Status für Marktplatz/Checkout | PI 2 | — | — | — |
| Snacks | — | CPT „spiele“ API/Modell für Frontend | Sprint 4 | — | — | — |

**Legende Status:** 🟢 Erledigt | 🟡 In Arbeit | 🔴 Offen / Blockiert

---

## Team-Lieferungen (PI 1)

### Team Badfellas

| Feature / Milestone | Ziel-Sprint | Status | Evidence |
|--------------------|-------------|--------|----------|
| SSO – Registrierung, Accounttypen | 2 | | PR + CI |
| Event-Broker – Contract + erste Events | 2–3 | | ADR + Schema-Repo/Link |
| Cookie & Consent (DSGVO) | 2 | | PR + Nachweis |
| TTL Deletion (Verifizierungsdokumente) | 3 oder PI 2 | | Policy-Dokument + Test |

### Team Rockstars

| Feature / Milestone | Ziel-Sprint | Abhängigkeit | Status | Evidence |
|--------------------|-------------|--------------|--------|----------|
| Trust Center (Pending/Verified/Rejected) | 2–3 | Identity (Badfellas) | | PR + BDD |
| Erfahrungslevel (AFO-801) | 2 | Identity | | PR |
| Verkaufsblockade TC-810-1 | 3 | Trust Center | | BDD TC-810-1 grün |
| Projektbörse – Filter Verified | 3–4 | Trust Center | | PR |

### Team Snacks

| Feature / Milestone | Ziel-Sprint | Abhängigkeit | Status | Evidence |
|--------------------|-------------|--------------|--------|----------|
| CPT „spiele“ + Taxonomien | 1–2 | — | | PR + Migrations/Seeds |
| Daten-Integrität & Validierung | 2 | CPT | | PR + Tests |
| Redaktions-Workflow (Autor/Redakteur) | 2–3 | CPT | | PR |
| Facettensuche (kontextsensitiv) | 3–4 | CPT, optional Identity | | PR + A11y Evidence |
| Breadcrumbs & Leerzustand | 3–4 | Facettensuche | | PR + A11y Evidence |

---

## ART-weite Meilensteine (PI 1)

| Meilenstein | Ziel-Datum | Bedingung |
|-------------|------------|-----------|
| M1: Identity nutzbar | Ende Sprint 2 | Registrierung + Rollen; Rockstars/Snacks können anbinden |
| M2: Trust Center live | Ende Sprint 3 | Workflow Pending/Verified/Rejected; TC-810-1 grün |
| M3: Spiele-Backend lieferbar | Ende Sprint 3 | CPT, Taxonomien, Validierung, Redaktions-Workflow |
| M4: Erste Integration (E2E) | Ende PI 1 | Ein User registriert → Trust-Status → (später) Filter Börse / Spiele-Liste |

---

## Risiken & Blocker (ROAM)

| ID | Risiko / Blocker | Impact | Owner | Mitigation / nächster Schritt |
|----|------------------|--------|-------|--------------------------------|
| R1 | Auth-Contract unklar | Rockstars, Snacks blockiert | System Architect | ADR bis Sprint 1 Ende |
| R2 | (Beispiel) | | | |

**ROAM:** Resolve, Own, Accept, Mitigate — jede Zeile muss eine der vier Kategorien haben.

---

## Nächste Schritte (nach diesem Board)

1. **ADR: Identity/SSO-Contract** (System Architect + Badfellas Lead) — bis wann: _____________  
2. **Event-Schema v1** (Badfellas) — bis wann: _____________  
3. **Program Board** nach jedem ART Sync aktualisieren; rote Abhängigkeiten zuerst besprechen.

# Nächste Schritte — Plattform weiterbauen

**Stand:** PI 1 Sprint 2 abgeschlossen; NFRs (Coverage, SonarCloud vorbereitet); **Option A (A1–A3) umgesetzt:** Stripe Checkout im Marktplatz, Spiele-UI mit Facetten-Filtern, Projektbörse/Trust Center UX (Limit, Status, CTAs).  
**Frage:** Womit kommen wir als nächstes weiter?

---

## Was bereits steht (Kurz)

| Bereich | Status |
|---------|--------|
| **Identity** | SSO, Registrierung (Accounttypen), Login/JWT, GET /me, Cookie/Consent (E1-F1, E1-F3). |
| **Events** | Event-Broker (POST/GET), Tests (E1-F2). |
| **Trust Center** | Profile, Erfahrungslevel, Pending/Verified/Rejected, Upload, can-monetize, TTL Deletion (E2-F1, E2-F2, E2-F4, TC-810-1). |
| **Projektbörse** | Projekte, Bewerbungen, Tier-Limit, Maklergebühr (E2-F3, AFO-201/203/204/401). |
| **Marktplatz** | Produkte, Orders, Publish (Verified), Purchase, Stripe-Webhook, Split (E4-F1 teilweise). |
| **Frontend B2B** | a11y-match-ui: Login, Trust Center, Projektbörse, Marktplatz, „Eingeloggt als …“ (GET /me). |
| **Spiele (Tech Guide)** | Backend: CPT, Taxonomien, Facetten, Redaktions-Workflow; minimale UI GET /spiele (E3-F1–E3-F6). |

---

## Was bauen wir als nächstes? (Priorisierte Vorschläge)

Drei sinnvolle Richtungen — je nachdem, ob ihr **sofort sichtbaren Nutzen**, **vollständige Zahlung** oder **neue Produktstränge** priorisiert.

### Option A — Sofort sichtbarer Nutzen (empfohlen)

**Fokus:** B2B-Frontend und Tech-Guide für echte Nutzer nutzbar machen.

| Priorität | Was bauen | Team | Status |
|-----------|------------|------|--------|
| ~~**A1**~~ | ~~Stripe Checkout im Frontend~~ | Rockstars | ✅ **Erledigt** — Marktplatz: Stripe Elements, clientSecret, Zahlung abschließen (VITE_STRIPE_PUBLISHABLE_KEY). |
| ~~**A2**~~ | ~~Spiele-UI mit Facetten-Filtern~~ | Snacks | ✅ **Erledigt** — GET /spiele: Filter Medienart, Altersfreigabe, Spielbarkeit, Barriere-Feature (Terms); „X Ergebnisse“, „Alle Filter löschen“. |
| ~~**A3**~~ | ~~Projektbörse / Trust Center UX~~ | Rockstars | ✅ **Erledigt** — Bewerbungslimit (X von Y), Verifizierungs-Hinweis + „Jetzt verifizieren“, Trust Center: Status-Badge, Upload-Verifizierung. |

**Ergebnis:** Nutzer können echte Käufe tätigen, Spiele zielgerichtet suchen, B2B-Flow wirkt runder.

---

### Option B — Zahlung & Infrastruktur fertigstellen

**Fokus:** E4-F1 (Stripe) und ggf. E4-F2 (OAuth) durchziehen.

| Priorität | Was bauen | Team | Konkret |
|-----------|------------|------|---------|
| **B1** | **Stripe Checkout Ende-zu-Ende** | Rockstars / Badfellas | Wie A1; plus: Erfolgs-/Fehlerseite, Order-Status aktualisieren, ggf. E-Mail/Event bei Erfolg. |
| **B2** | **OAuth-Spike Slack/Teams (E4-F2)** | Badfellas | Optional: Spike „Benachrichtigung bei neuer Bewerbung / neuem Verkauf“ an konfigurierbaren Kanal. |

**Ergebnis:** Zahlungsfluss ist produktionsnah; optional erste Notifications.

---

### Option C — Neue Produktstränge (größere Schritte)

**Fokus:** Foren (E5) oder B2C/Endnutzer (dann AFO-101/102).

| Priorität | Was bauen | Team | Konkret |
|-----------|------------|------|---------|
| **C1** | **Foren (E5-F1)** | Snacks | Öffentliche Foren-Threads: Backend (Threads, Posts), Berechtigungen, erste UI. Danach AFO-604/605 (Moderator, Sanktionen) sinnvoll. |
| **C2** | **B2C / Endnutzer-Registrierung + Age-Gate** | Badfellas + Snacks | AFO-101 (Geburtsdatum bei Endnutzer), AFO-102 (18+-Filter für Spiele). Erst wenn B2C-Strategie steht. |

**Ergebnis:** Entweder Community-Feature (Foren) oder klare B2C-Spur (Altersfreigabe).

---

## Wie geht's weiter? — Nächste Prioritäten

Option A (A1–A3) ist erledigt. Sinnvolle nächste Züge:

| Reihenfolge | Was | Warum |
|-------------|-----|--------|
| **1** | **B1 — Stripe Ende-zu-Ende** | Erfolgs-/Fehlerseite nach Zahlung, Order-Status aktualisieren, ggf. Event/E-Mail bei Erfolg. Macht den Kauf-Flow produktionsnah. |
| **2** | **B2 — OAuth-Spike Slack/Teams (E4-F2)** | Optional: Benachrichtigung bei neuer Bewerbung / neuem Verkauf in konfigurierbaren Kanal. |
| **3** | **Teil 1 Backlog (AFO-811–813, NFR-012)** | Zertifikate: Upload-Formate (PDF/JPG/PNG), Audit-Trail, Verschlüsselung at Rest. Wenn Kapazität im Trust Center. |
| **4** | **C1 — Foren (E5-F1)** | Öffentliche Foren-Threads, wenn Community gewünscht. |
| **5** | **Teil 2 Backlog (AFO-901–905)** | App-Marktplatz (Tech-Vendor, App-Listing, Redaktions-Gate, Sponsoring, VPAT-Gate) — nach E3/Identity-Erweiterung. |

**Noch nicht ziehen:** AFO-101–104, 604/605 (PRODUCT_BACKLOG, bis fachlich dran).

---

## Demo: Vertical Slice — wann und ob möglich?

**Kurz:** Ein Vertical Slice ist **nicht unmöglich**, sondern mit der aktuellen Architektur gut machbar. Es gibt bereits End-zu-End-Flows; für Demo-Zwecke fehlt vor allem **eine festgelegte Slice-Definition** und ein **reproduzierbares Setup** (lokal/Staging).

| Slice | Beschreibung | Status | Zeitrahmen Demo-tauglich |
|-------|--------------|--------|---------------------------|
| **Slice 1: Marktplatz-Kauf** | Registrierung (Identity) → Login → Match-UI → Produkt wählen → Stripe Checkout → Erfolg → „Meine Bestellungen". | Technisch umgesetzt (B1). | **Jetzt** demo-fähig, sobald alle Apps lokal/Staging laufen + Stripe Test-Keys + ggf. Seed-Daten (ein Produkt). |
| **Slice 2: Verifizierung → Projektbörse** | Registrierung → Profil → Verifizierungs-Upload → (Admin setzt Verified) → Projektbörse → Bewerbung einreichen → Event Application.Created. | Umgesetzt. | **Jetzt** demo-fähig mit Reviewer-Secret und einmaligem Admin-Schritt. |
| **Slice 3: Community (Spiele + Foren)** | Tech Guide: /spiele (Filter), /foren (Threads/Posts). Ohne Login lesen; mit JWT Post schreiben. | Umgesetzt (C1, E3). | **Jetzt** demo-fähig. |
| **M4 (Program Board)** | „User registriert → Trust-Status → Filter Börse / Spiele-Liste". | Entspricht Slice 1 + 2 + 3 kombiniert. | **Ende PI 1** (nach Sprint 3) als **offizieller** Demo-Vertical-Slice abnahmebereit. |

**Empfehlung:** Einen **einzigen** Demo-Vertical-Slice verbindlich machen (z. B. Slice 1 oder M4), mit kurzer **Demo-Checkliste** (welche Apps starten, welche Env-Vars, welche Reihenfolge). Dann: **Ende PI 1 / nach Sprint 3** als Ziel für „Demo-Vertical-Slice abnahmebereit" eintragen. Optional: kleines **DEMO_VERTICAL_SLICE.md** mit Schritt-für-Schritt-Anleitung und Seed-Daten.

---

## Wo es dokumentiert bleibt

- **Epics/Features:** ERSTER_PI_BACKLOG.md  
- **Laufende Anforderungen / AFOs:** PRODUCT_BACKLOG.md  
- **Sprint-Stand & konkrete Aufgaben:** PI1_Sprint2_Status.md  
- **Diese Übersicht:** NAECHSTE_SCHRITTE_PLATTFORM.md (bei Bedarf aktualisieren).

**Konkreter nächster Schritt (Empfehlung):** **B1** — Nach erfolgreicher Stripe-Zahlung: Erfolgsseite/Redirect, Order-Status „paid“ anzeigen, optional Event `Order.Completed` für Notifications. Wenn du sagst, ob ihr **B1**, **B2**, **Teil 1 (Zertifikate)** oder **C1 (Foren)** zuerst wollen, kann der Bau-Schritt konkret ausformuliert werden.

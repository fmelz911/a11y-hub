# Product Backlog — A11y Hub

Zentraler Einstieg für **alle** Anforderungen: Epics/Features aus der PI-Planung und **laufende Anforderungen** (z. B. von dir als Plattformbetreiber während der Entwicklung).

---

## Wo findest du was?

| Inhalt | Datei / Ort |
|--------|-------------|
| **Epics & Features (PI-Planung)** | **ERSTER_PI_BACKLOG.md** — Epics 1–6, erste Stories, Team-Fokus. |
| **Laufende Anforderungen** | **Diese Datei** — Tabelle „Laufende Anforderungen“ unten. Hier kannst du jederzeit neue Wünsche/Anforderungen eintragen. |
| **Sprint-Stand** | **PI1_Sprint1_Status.md**, **PI1_Sprint2_Status.md** — was erledigt ist, Architekturgates, nächste Ziele. |

---

## Ablauf: Anforderungen einfügen & vor Sprint prüfen

1. **Neue Anforderungen einfügen**  
   Du trägst sie in der Tabelle **„Laufende Anforderungen“** unten ein: kurze Beschreibung, optional Quelle (z. B. „Plattformbetreiber“), Status zunächst **Offen**.

2. **Vor jedem Sprint / PI**  
   Der Agent (oder du) prüft die Tabelle:
   - **Neue Zeilen** mit Status „Offen“ werden ins Sprint-/PI-Backlog oder in die Planung aufgenommen (oder bewusst zurückgestellt).
   - **Erledigte** werden auf **Erledigt** gesetzt; optional **Sprint/PI** und **Erledigt am** ergänzt.

3. **Erledigte markieren**  
   Sobald etwas umgesetzt ist: Status auf **Erledigt** setzen, optional **Erledigt am** (Datum) und **Sprint/PI** eintragen.

Du kannst die Tabelle jederzeit erweitern (neue Zeilen); der Agent markiert Erledigtes bei der nächsten Sprint-/PI-Prüfung.

---

## Laufende Anforderungen (Plattformbetreiber & Sonstige)

Neue Anforderungen hier eintragen. Vor jedem Sprint/PI: Agent prüft neue Einträge und markiert Erledigtes.

| ID | Anforderung | Team(s) | Quelle | Status | Sprint/PI | Erledigt am |
|----|-------------|---------|--------|--------|-----------|-------------|
| **AFO-101** | **Age-Gate/Identity:** Bei Registrierung von Endnutzern MUSS das System das Geburtsdatum erheben (Privacy by Design: nur zur Altersverifikation; NFR-002). | Badfellas | Neue Verträge | Offen | — | — |
| **AFO-102** | **Content-Blocking:** Das System MUSS auf Backend-Ebene alle Spiele mit Altersfreigabe 18 aus Suchergebnissen, Listen und Direktaufrufen (Routing) herausfiltern, wenn der Nutzer jünger als 18 ist oder ein nicht-eingeloggter Gast ist. | Badfellas, Snacks | Neue Verträge | Offen | — | — |
| **AFO-103** | **Sub-Rolle Lehrer:** Das System MUSS bei B2C-Accounts die Zuweisung der optionalen Unterrolle „Pädagoge/Lehrer“ ermöglichen. | Snacks | Neue Verträge | Offen | — | — |
| **AFO-104** | **Pädagogischer Feed:** Das System MUSS für Nutzer mit der Rolle „Pädagoge/Lehrer“ ein personalisiertes Dashboard (Empfehlungs-Feed) bereitstellen, das primär Spiele mit dem Taxonomie-Term „Pädagogischer Schwerpunkt“ auflistet. | Snacks | Neue Verträge | Offen | — | — |
| **AFO-604** | **Moderations-Rolle:** Das System MUSS eine administrative Rolle „Community-Moderator“ bereitstellen (kann Unterrolle des globalen Admins sein). | Snacks, Badfellas | Neue Verträge | Offen | — | — |
| **AFO-605** | **Sanktions-Werkzeuge:** Das System MUSS dem „Community-Moderator“ ermöglichen, Foren-Threads unsichtbar zu schalten (Soft-Delete) und Nutzer-Accounts temporär oder permanent für Community-Interaktionen zu sperren. | Snacks, Badfellas | Neue Verträge | Offen | — | — |

---

### Teil 1: Prüfung der Zertifikate (Trust Center Workflow) — Team Rockstars

**Hintergrund:** Human-in-the-Loop für MVP (keine rein automatisierte Zertifikatsprüfung); strikte Upload- und Lösch-Verträge für hybride Dokumente (PDF, Scans).

| ID | Anforderung | Team(s) | Quelle | Status | Sprint/PI | Erledigt am |
|----|-------------|---------|--------|--------|-----------|-------------|
| **AFO-811** | **Upload-Formate:** Das System MUSS beim Verifizierungs-Workflow den Upload von digitalen Dokumenten (PDF) sowie gescannten Papier-Zertifikaten (JPG, PNG) ermöglichen. | Rockstars | Neue Verträge (Zertifikate) | Offen | — | — |
| **AFO-812** | **Human-in-the-Loop:** Der Statusübergang eines Experten-Profils von „Pending“ auf „Verified“ oder „Rejected“ MUSS exklusiv durch einen menschlichen System-Administrator (oder Sub-Rolle „Compliance-Officer“) im Backend manuell ausgelöst werden. | Rockstars | Neue Verträge (Zertifikate) | Offen | — | — |
| **AFO-813** | **Audit-Trail:** Das System MUSS in der Datenbank protokollieren (Log), welcher Administrator wann die manuelle Freigabe oder Ablehnung eines Zertifikats durchgeführt hat (Observability). | Rockstars | Neue Verträge (Zertifikate) | Offen | — | — |
| **NFR-012** | **Data at Rest:** Hochgeladene Zertifikate MÜSSEN auf dem Server verschlüsselt abgelegt werden, bis sie nach erfolgreichem oder abgelehntem Review gemäß NFR-011 (TTL Deletion) physisch vom Storage gelöscht werden. | Rockstars | Neue Verträge (Zertifikate) | Offen | — | — |

**Bestehende Umsetzung (Abgleich):** PATCH trust-status bereits nur per Reviewer (X-Reviewer-Secret); TTL Deletion bei Rejected vorhanden (E1-F4). Delta: AFO-811 = explizite Formate PDF/JPG/PNG + Validierung; AFO-812 = formal abgesichert, ggf. Sub-Rolle „Compliance-Officer“; AFO-813 = neues Audit-Log (Tabelle/Spalten); NFR-012 = Verschlüsselung at Rest für Verifizierungsdokumente.

---

### Teil 2: Marktplatz für Accessibility-Apps (Software & Tools) — Snacks & Badfellas

**Hintergrund:** App-Marktplatz für Drittanbieter: Tech-Vendors listen A11y-Tools im Tech Guide, Redaktions-Gate, Premium-Platzierung via Stripe; Compliance-Gate (VPAT/EN 301 549) analog UGC.

| ID | Anforderung | Team(s) | Quelle | Status | Sprint/PI | Erledigt am |
|----|-------------|---------|--------|--------|-----------|-------------|
| **AFO-901** | **Vendor-Rolle:** Das System MUSS eine spezifische B2B-Sub-Rolle „Tech-Vendor“ (Software-Hersteller) für den zentralen SSO-Account bereitstellen. | Badfellas | Neue Verträge (App-Marktplatz) | Offen | — | — |
| **AFO-902** | **App-Listing anlegen:** Das System MUSS Tech-Vendors ermöglichen, ihre Software-Produkte (A11y-Apps/Tools) als Entität im Tech Guide anzulegen (analog CPT „spiele“). | Snacks | Neue Verträge (App-Marktplatz) | Offen | — | — |
| **AFO-903** | **Redaktions-Gate Apps:** Das System MUSS die Veröffentlichung eines App-Listings durch den Vendor blockieren, bis ein interner System-Redakteur das Listing manuell geprüft und freigegeben hat (Wiederverwendung Redaktions-Workflow). | Snacks | Neue Verträge (App-Marktplatz) | Offen | — | — |
| **AFO-904** | **Sponsoring/Premium Listing:** Das System MUSS Tech-Vendors ermöglichen, über Stripe-Checkout (Wiederverwendung AFO-704) eine gebührenpflichtige Premium-Platzierung (Sponsoring) für ihre App zu buchen. | Snacks, Badfellas | Neue Verträge (App-Marktplatz) | Erledigt | — | — |
| **AFO-905** | **App-Compliance-Gate:** Analog UGC (AFO-303/305) MUSS das System beim Einreichen einer App durch den Vendor zwingend den Upload einer maschinenlesbaren Konformitätserklärung (z. B. VPAT WCAG 2.2 / EN 301 549) einfordern. Fehlt der Nachweis, MUSS die Einreichung blockiert werden. | Snacks | Neue Verträge (App-Marktplatz) | Offen | — | — |

**Abhängigkeiten:** AFO-901 (Identity/SSO) vor AFO-902/903/904/905; AFO-902/903 analog Spiele-CPT; AFO-904 nutzt bestehenden Stripe-Checkout; AFO-905 Referenz AFO-303/305 prüfen und später einplanen.

---

### Priorisierung: Enabler zuerst, AFOs wenn fachlich dran

**Ziel des Backlogs:** Nichts vergessen — alle Anforderungen stehen drin. Sie werden aber **nicht** vor die laufende Enabler-Arbeit gezogen.

- **Jetzt priorisiert:** Was die Teams enabelt (Badfellas: SSO, Event-Broker, Cookie/Consent; Rockstars: Trust Center; Snacks: CPT Spiele, Taxonomien, Redaktions-Workflow). Siehe **ERSTER_PI_BACKLOG.md**.
- **AFO-101 bis AFO-104, AFO-604/605:** Bewusst **zurückgestellt**. Umsetzung erst, wenn die fachliche Abhängigkeit da ist:
  - **AFO-101/102:** wenn B2C-Registrierung (Endnutzer) und/oder Spiele-Katalog mit Altersfreigabe live sind.
  - **AFO-103/104:** wenn B2C-UI und Spiele-Listen stehen; Pädagoge-Rolle und Feed dann ergänzen.
  - **AFO-604/605:** wenn Foren (Epic 5) gebaut werden; Moderations-Rolle und Sanktions-Werkzeuge dort einbauen.
- **Teil 1 (AFO-811, AFO-812, AFO-813, NFR-012):** Später einplanen, sobald Trust Center und Reviewer-Workflow Kapazität haben; NFR-011 (TTL Deletion) ist bereits umgesetzt (E1-F4), NFR-012 ergänzt Verschlüsselung at Rest.
- **Teil 2 (AFO-901 bis AFO-905):** Später einplanen; nach E3 (Spiele/Redaktion) und Identity-Erweiterung. AFO-905 (VPAT/Compliance-Gate) Referenz AFO-303/305 prüfen und mit UGC-Konzept abstimmen.
- **Rollen/Rechte „richtig“ (erweiterbares Modell):** Erst umsetzen, wenn die **erste** Anforderung es braucht (z. B. Community-Moderator bei E5, oder Geburtsdatum bei Endnutzer-Registrierung). Bis dahin reichen Rollen-Referenz und Backlog — keine Vorab-Implementierung.

Vor jedem Sprint/PI prüfen wir das Backlog; neue/erledigte Einträge wie beschrieben pflegen. Gezogen werden zuerst die Enabler-Features aus dem PI-Backlog.

---

## Kurz: Haben wir das schon?

- **Epic-/Feature-Backlog:** Ja — **ERSTER_PI_BACKLOG.md**.
- **Ort für laufende Anforderungen (einfügen, erledigt markieren):** Ja — **diese Datei (PRODUCT_BACKLOG.md)** mit der Tabelle oben.
- **Ablauf (vor Sprint prüfen, erledigt markieren):** Ja — festgehalten im Abschnitt **„Ablauf“**; der Agent prüft vor Sprint/PI und setzt Erledigte auf „Erledigt“.

Wenn du willst, können wir die erste Zeile in „Laufende Anforderungen“ mit einer echten Anforderung von dir füllen (z. B. Admin/Content-Management).

# Erstes PI-Backlog — A11y Hub

Priorisierte Epics und erste Features/Stories für PI 1. Abhängigkeiten: **Badfellas (Foundation) zuerst**, dann Rockstars und Snacks können parallel aufsetzen, sobald Identity/Events nutzbar sind.

**Single Source of Truth (Anforderungen & AFOs):** Konkrete AFO-Verträge und laufende Anforderungen (inkl. Status, Teams und Sprint/PI) werden im `Plattform/00 - Loslegen/PRODUCT_BACKLOG.md` gepflegt. Dieses PI-Backlog verlinkt auf AFO-IDs, ohne ihre Inhalte zu duplizieren.

---

## Epic 1: Identity & Event-Backbone (Team Badfellas)

**Ziel:** SSO und Event-Broker stehen; andere Teams können sich anbinden.

| ID | Feature / Story | Beschreibung | Abhängigkeit |
|----|-----------------|--------------|--------------|
| E1-F1 | SSO – Accounttypen & Registrierung | Accountsystem mit Rollen: Auftraggeber, Experte, Influencer, Endnutzer. Registrierung (E-Mail/Passwort) funktionsfähig. | — |
| E1-F2 | Event-Broker – Contract & erste Events | Webhooks/Message-Broker-Architektur; Event-Schema (z. B. User.Registered, Profile.Updated); Dokumentation für Consumer. | — |
| E1-F3 | Cookie & Consent (DSGVO) | Cookie-Banner, Consent-Erfassung, keine Third-Party-Tracker ohne Consent. | — |
| E1-F4 | TTL Deletion – Verifizierungsdokumente | Abgelehnte Zertifikate/Verifizierungsdokumente werden nach Review physisch gelöscht (Speicher-Policy). | Abnahme durch Rockstars (Trust Center) |

**PI-1-Fokus Badfellas:** E1-F1, E1-F2, E1-F3 lieferbar; E1-F4 kann in PI 2 oder gegen Ende PI 1.

---

## Epic 2: Trust Center & B2B-Grundlagen (Team Rockstars)

**Ziel:** Verifizierungs-Workflow läuft; Experten haben Erfahrungslevel; Projektbörse ist vorbereitet.

| ID | Feature / Story | Beschreibung | Abhängigkeit |
|----|-----------------|--------------|--------------|
| E2-F1 | Trust Center – Workflow | Status Pending / Verified / Rejected; Upload digitaler Nachweise (z. B. IAAP); Freigabe-Workflow. | E1-F1 (Identity) |
| E2-F2 | Profil – Erfahrungslevel (AFO-801) | Bei Experten-Registrierung feste Taxonomie (z. B. Junior, Senior); ab „Professional“ Upload-Nachweis Pflicht. | E1-F1 |
| E2-F3 | Projektbörse – Filter „Verified“ | Projektbörse nur für Profile mit Status „Verified“ filterbar (AFO-808). | E2-F1 |
| E2-F4 | Verkaufsblockade (TC-810-1) | System blockiert Veröffentlichung kostenpflichtiger Produkte, wenn Trust-Status nicht Verified; BDD-Test TC-810-1 grün. | E2-F1 |

**PI-1-Fokus Rockstars:** E2-F1, E2-F2, E2-F4 (TC-810-1); E2-F3 sobald Börse-UI geplant.

---

## Epic 3: Spiele-Datenbank & Facettensuche (Team Snacks)

**Ziel:** Datenmodell „Spiele“ (CPT + Taxonomien), kontextsensitive Facetten, erste Listen- und Detailansicht.

| ID | Feature / Story | Beschreibung | Abhängigkeit |
|----|-----------------|--------------|--------------|
| E3-F1 | CPT „spiele“ & Pflichtfelder | Custom Post Type; Pflichtfelder: Titel, Kurzbeschreibung (280–500 Zeichen), Medienart, Altersfreigabe, Spielbarkeit, Barrierefrei-Features, Bezug/Quelle. | — (Backend kann parallel) |
| E3-F2 | Taxonomien (DRY) | medienart, genre (Videospiel), plattform (Videospiel), spieltyp (Brett/Gesellschaft), fokus_kleinkind (Kleinkind), barriere_feature (global). | E3-F1 |
| E3-F3 | Daten-Integrität & Validierung | Genau eine Medienart pro Spiel; Speichern verhindern, wenn Pflichtfelder fehlen; kontextsensitive Pflichten (z. B. Plattform nur bei Videospiel). | E3-F1, E3-F2 |
| E3-F4 | Facettensuche – kontextsensitiv | Globale Filter (Medienart, Altersfreigabe, Spielbarkeit, Barrierefrei-Features); bei Videospiel: Plattform, Genre; ARIA Live-Region „X Ergebnisse“. | E3-F2, E1-F1 für ggf. Auth |
| E3-F5 | Redaktions-Workflow | Rollen: Autor (anlegen), Redakteur (veröffentlichen); Backend-Logik. | E3-F1 |
| E3-F6 | UI: Breadcrumbs & Leerzustand | Barrierefreie Breadcrumbs inkl. Medienart; bei 0 Treffern Hinweis + „Alle Filter löschen“. | E3-F4 |

**PI-1-Fokus Snacks:** E3-F1, E3-F2, E3-F3, E3-F5; E3-F4 (Facetten) und E3-F6 in PI 1 oder Anfang PI 2.

---

## Epic 4: Zahlung & Notifications (Team Badfellas, nach E1)

**Ziel:** Stripe-Integration, Split-Payment; OAuth für Slack/Teams (AFO-501) vorbereitet.

| ID | Feature / Story | Beschreibung | Abhängigkeit |
|----|-----------------|--------------|--------------|
| E4-F1 | Stripe – Checkout & Split-Payment | Zahlungsfluss; Plattform-Provision vs. Experten-Erlös automatisiert (AFO-704). | E1-F1, E2-F1 (Marktplatz-Kontext) |
| E4-F2 | OAuth 2.0 – Drittanbieter-Messenger (AFO-501) | OAuth-Autorisierung für Slack/Teams; Event-basierte Notifications an konfigurierte Kanäle. | E1-F2 (Events) |

**PI-1-Fokus:** E4-F1 kann in PI 2 priorisiert werden; E4-F2 als Enabler/Spike in PI 1 möglich.

---

## Epic 5: Community & Foren (Team Snacks)

**Ziel:** Öffentliche Foren-Threads und private Diskussionsgruppen (AFO-602/603).

| ID | Feature / Story | Beschreibung | Abhängigkeit |
|----|-----------------|--------------|--------------|
| E5-F1 | Öffentliche Foren-Threads | Erstellung und Anzeige öffentlicher Threads; Berechtigungen, Moderation (Grundlagen). | E1-F1 |
| E5-F2 | Private Diskussionsgruppen | Isolierte, private Gruppen; Einladung/Zugang. | E1-F1, E5-F1 |

**PI-1-Fokus:** In PI 2 oder nach E3-F4; in PI 1 nur als Platzhalter/Spike wenn Kapazität.

---

## Epic 6: UGC & A11y-Compliance (alle Teams)

**Ziel:** Upload von UGC (PDFs, Videos) nur mit Barrierefreiheits-Erklärung (AFO-303/305).

| ID | Feature / Story | Beschreibung | Abhängigkeit |
|----|-----------------|--------------|--------------|
| E6-F1 | UGC-Upload – Konformitätserklärung | Beim Upload Auswahl WCAG-Level; bei A/AA maschinenlesbare Erklärung Pflicht; sonst Upload blockieren. | E2-F1 (Trust/Profile), E5 (Community) |

**PI-1-Fokus:** Sobald erste Upload-Flows existieren (z. B. Verifizierungsdokumente, Community-Inhalte).

---

## Zusammenfassung PI-1-Commitment (Vorschlag)

| Team | Lieferbare Features Ende PI 1 |
|------|-------------------------------|
| **Badfellas** | SSO (Registrierung, Rollen), Event-Broker (Contract + erste Events), Cookie/Consent; optional TTL Deletion. |
| **Rockstars** | Trust Center (Pending/Verified/Rejected), Erfahrungslevel (AFO-801), Verkaufsblockade TC-810-1. |
| **Snacks** | CPT „spiele“, Taxonomien, Validierung/Daten-Integrität, Redaktions-Workflow; optional erste Facetten-UI. |

---

## Nutzung dieses Backlogs

- In eurem Backlog-Tool (GitHub Projects, Notion, Jira, etc.) **Epics** und **Features** anlegen; Stories daraus ableiten.
- Jedes Ticket mit **Trigger** und **Required Collaborators** versehen (siehe `ticket-template/ticket-template-agentic.md`).
- **Definition of Ready** prüfen (siehe DEFINITION_OF_READY.md), bevor ein Ticket in den Sprint geht.

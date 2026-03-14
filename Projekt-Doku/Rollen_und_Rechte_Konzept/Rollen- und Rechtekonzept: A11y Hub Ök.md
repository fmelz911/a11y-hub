# Rollen- und Rechtekonzept: A11y Hub Ökosystem (v2.0)

Dieses Dokument definiert das allumfassende, leichtgewichtige Rollen- und Rechtekonzept für das gesamte Dachmarken-System (Single-Sign-On). Es trennt die Customer Journeys in B2B und B2C und definiert die vertraglichen Zugangsbeschränkungen, Alters-Gates und Moderations-Rechte.

**Single Source of Truth (AFO-Verträge):** Die detaillierten, versionierten Anforderungen (inkl. AFO-IDs, Status, Teams und Sprint/PI) werden zentral im `Plattform/00 - Loslegen/PRODUCT_BACKLOG.md` gepflegt. Dieses Rollen- und Rechtekonzept referenziert diese Anforderungen, dupliziert sie aber nicht.

## 1. Globale System- & Redaktions-Rollen (Shared Services)
Diese Rollen orchestrieren die Inhalte, die Community und die Infrastruktur über die gesamte Dachmarke hinweg.

* **Admin:** Hat systemweite Konfigurationsrechte und Zugriff auf alle Module. Der Admin-Zugriff sollte zwingend über 2FA (Zwei-Faktor-Authentifizierung) abgesichert sein.
* **Community-Moderator (AFO-604):** Verantwortlich für die Einhaltung der Nutzungsbedingungen (TOS) in den öffentlichen und privaten Foren-Threads.
  * **Sanktions-Gate (AFO-605):** Das System MUSS dem Community-Moderator ermöglichen, Foren-Threads unsichtbar zu schalten (Soft-Delete) und Nutzer-Accounts temporär oder permanent für Community-Interaktionen zu sperren.
* **Redakteur (Editor):** Die inhaltliche Freigabe-Instanz. Redakteure prüfen Inhalte auf Konsistenz (z.B. Zeichenlimits wie 280–500 Zeichen für Beschreibungen) und sind exklusiv berechtigt, Inhalte wie Spiele in der Datenbank zu veröffentlichen.
* **Autor (Writer):** Kann Inhalte im System vollständig anlegen und speichern.
  * **Publishing-Gate:** Die Veröffentlichung von Inhalten durch Autoren erfordert zwingend das Review und die Freigabe durch einen Redakteur.

---

## 2. Kontext: B2B Matchmaking ("A11y Match")
Fokus auf B2B-Umsätze, Maklergebühren und Rechtssicherheit für digitale Barrierefreiheit.

* **Auftraggeber (Unternehmen / KMU):** Entität, die A11y-Projekte ausschreibt oder Experten sucht.
  * *Sub-Rolle "Projektmanager":* Darf detaillierte Ausschreibungen erstellen und mit Experten kommunizieren.
  * *Sub-Rolle "Einkäufer/Billing":* Darf Rechnungen einsehen und Stripe-Zahlungen für Maklergebühren oder Marktplatz-Käufe autorisieren.
* **A11y-Experte (Freelancer / Agentur):** Natürliche oder juristische Person, die Dienstleistungen anbietet.
  * *Sub-Rolle "Agentur-Admin":* Verantwortlich für das Hochladen von digitalen Zertifikaten (z.B. IAAP) zur Verifizierung.
  * *Sub-Rolle "Mitarbeiter":* Darf sich auf Projekte bewerben, limitiert durch das Monetarisierungs-Tier (Free/Premium) des Agentur-Accounts.

**Harte Berechtigungs-Gates im B2B-Kontext:**
* **Profil-Qualifikation (AFO-801):** Das System MUSS bei der Registrierung die Zuweisung eines Erfahrungslevels (z.B. Junior, Senior) erzwingen.
* **Projektbörsen-Gate (AFO-808):** Das System MUSS die Projektbörse exklusiv auf Experten-Profile mit dem Trust-Status "Verified" filterbar machen.
* **Verkaufsblockade (TC-810-1):** Das System MUSS die Veröffentlichung von kostenpflichtigen digitalen Produkten (Marktplatz) hart blockieren, wenn der Experte nicht den "Verified" Status aufweist.

---

## 3. Kontext: B2C Community & Tech Guide ("A11y Tech Guide")
Fokus auf Inklusion, Community-Building, Assistenztechnologien und barrierefreie Spiele.

* **Endnutzer (Gamer / Betroffener):** Konsumiert den Information Hub, nutzt die kontextsensitive Facettensuche (z.B. "blind spielbar") und nimmt an Foren teil.
  * **Age-Gate (AFO-101 / AFO-102):** Das System MUSS bei der Registrierung das Geburtsdatum erheben und alle Spiele mit der `Altersfreigabe 18` auf Backend-Ebene ausblenden, wenn der Nutzer minderjährig ist.
  * *Sub-Rolle "Lehrer / Pädagoge" (AFO-103):* Kann als optionale Profil-Eigenschaft gewählt werden.
  * **Pädagogischer Feed (AFO-104):** Das System MUSS für die Rolle "Lehrer" einen personalisierten Feed bereitstellen, der Spiele mit dem Taxonomie-Term `Pädagogischer Schwerpunkt` priorisiert listet.
* **Influencer / Community-Creator:** Lädt nutzergenerierte Inhalte (UGC) wie Videos oder Dokumente hoch.

**Hartes Berechtigungs-Gate im B2C-Kontext:**
* **UGC Compliance-Gate (AFO-303 / 305):** Das System MUSS beim Upload von Dokumenten/Medien zwingend eine "Erklärung zur Barrierefreiheit" (mind. Level A/AA) einfordern. Fehlt diese, MUSS der Upload blockiert werden.

---

## 4. Sonderrolle: Gast (Nicht-eingeloggter Zustand)
* **Gast-Nutzer:** Ein Besucher ohne aktiven Account (SSO).
* **Such- & Lese-Rechte:** Ein Gast darf die Kataloge durchsuchen, Filter anwenden (inkl. Facettensuche) und öffentliche Inhalte konsumieren.
* **Transaktions-Blockade:** Das System MUSS Gäste bei dem Versuch, auf Projekte zu bieten, Forenbeiträge zu verfassen oder Käufe zu tätigen, an ein Registrierungs-/Login-Gate weiterleiten.
* **Gast-Age-Gate:** Das System MUSS für nicht-eingeloggte Gäste standardmäßig alle Spiele mit der `Altersfreigabe 18` aus Suchergebnissen und Listen herausfiltern, da keine Altersverifikation vorliegt.
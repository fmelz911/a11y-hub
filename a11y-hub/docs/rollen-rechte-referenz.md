# Rollen & Rechte — Referenz und Erweiterbarkeit

**Quelle (verbindlich):** `Plattform/Projekt-Doku/Rollen_und_Rechte_Konzept/Rollen- und Rechtekonzept: A11y Hub Ök.md`

Dieses Dokument verweist auf das Rollen- und Rechtekonzept der Projekt-Doku und legt fest, wie die technische Umsetzung **erweiterbar** bleibt, damit künftige Rollen (Admin, Redakteur, Community-Moderator, Sub-Rollen usw.) nachgeführt werden können, ohne Grundarchitektur zu brechen.

---

## 1. Verbindliche Quelle

Das **Rollen- und Rechtekonzept** in folgendem Ordner ist der Maßstab für alle Bereiche (Identity, A11y Match, A11y Tech Guide, künftige Apps):

- **Pfad:** `Plattform/Projekt-Doku/Rollen_und_Rechte_Konzept/`
- **Aktuelles Dokument:** `Rollen- und Rechtekonzept: A11y Hub Ök.md` (z. B. v2.0)

Dort definiert:

- **Globale System- & Redaktions-Rollen:** Admin, Community-Moderator (AFO-604/605), Redakteur, Autor
- **B2B Match (A11y Match):** Auftraggeber (Sub: Projektmanager, Einkäufer/Billing), A11y-Experte (Sub: Agentur-Admin, Mitarbeiter); Gates AFO-801, AFO-808, TC-810-1
- **B2C Tech Guide:** Endnutzer (Age-Gate AFO-101/102, Lehrer AFO-103/104), Influencer; UGC-Gate AFO-303/305
- **Gast:** Lese-/Such-Rechte, Transaktions-Blockade, Gast-Age-Gate

Bei Widersprüchen zwischen Code und diesem Konzept gilt das Konzept; der Code ist anzupassen.

---

## 2. Erweiterbarkeits-Prinzip

Damit wir **nicht alle Rollen heute schon** implementieren müssen, aber später nachziehen können:

- **Identity (Account):**  
  - Derzeit: Ein **AccountType** pro Account (Auftraggeber, Experte, Influencer, Endnutzer) – aus dem Konzept abgeleitet.  
  - **Erweiterbar:** Zusätzliche Rollen (z. B. Admin, Redakteur, Community-Moderator) sollen **nicht** nur durch Erweiterung einer festen Enum abgebildet werden. Stattdessen:
    - Option A: Eigene Tabelle **user_roles** (user_id, role_slug, scope optional), oder  
    - Option B: Erweiterbares Feld **roles** (z. B. JSON-Array oder zweite Tabelle) neben **account_type**.  
  - **account_type** bleibt die „Haupt-Journey“ (B2B/B2C); feinere Rechte (Admin, Redakteur, Moderator) kommen über die erweiterbare Rollen-Zuordnung dazu.
- **Apps (Match, Tech Guide, …):**  
  - Berechtigungsprüfungen sollen **Rollen-Checks** nutzen (z. B. „ist Redakteur“, „ist Admin“), die aus Identity oder einer gemeinsamen Rollen-Quelle kommen.  
  - Keine hart kodierten Listen aller möglichen Rollen in jeder App; neue Rollen aus dem Konzept werden in der Rollen-Quelle ergänzt und in den Apps über zentrale Checks (z. B. „hat Rolle X“) abgefragt.

Konkrete Implementierung (Identity-Schema für Rollen, API für Rollen-Abfrage) folgt in einem eigenen ADR/Backlog, sobald die erste „Über-AccountType-hinaus“-Rolle (z. B. Admin) umgesetzt wird.

---

## 3. Wo im Code heute Rollen/Rechte vorkommen

| Bereich | Aktuell | Bezug Konzept |
|--------|---------|----------------|
| Identity | account_type: Auftraggeber, Experte, Influencer, Endnutzer | §2 B2B, §3 B2C, §4 Gast |
| A11y Match | Projekte nur für Auftraggeber; Bewerbungen nur für Experte; Publish nur Verified (TC-810-1) | AFO-808, TC-810-1, Sub-Rollen (später) |
| A11y Tech Guide | Autor/Redakteur-Workflow (Draft/Publish); keine Age-Gates/Gast-Filter im Backend noch | E3-F5 Redaktions-Workflow; AFO-101/102/103/104 wenn B2C-UI |

---

## 4. Nächste Schritte (Backlog)

- Rollen-Tabelle / erweiterbares Rollen-Modell in Identity (oder gemeinsames Modul) einführen, sobald erste Admin- oder Redakteur-Features geplant sind.
- Gemeinsame Abfrage „hat Rolle X“ (z. B. für Admin, Redakteur, Community-Moderator) bereitstellen und in Match/Tech Guide nutzen.

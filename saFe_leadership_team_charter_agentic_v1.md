---
name: safe-leadership-team-charter-agentic-v1
description: Verbindliches SAFe-Leadership-Regelwerk für ART-/Portfolio-Ebene. Muss vor der Arbeit von Leadership-Agenten geladen werden. Definiert Governance, PI-Steuerung, Eskalation, teamübergreifende Qualitäts-Gates, Abhängigkeitsmanagement, Evidence-Policy und Entscheidungsregeln für das SAFe-Agenten-Team. Projektübergreifend.
---

# SAFe Leadership Charter (Agentic Scrum / ART Governance) — v1

Dieser Charter gilt **projektübergreifend** für alle Vorhaben, die mit dem SAFe-Agenten-Team auf ART-, Solution- oder Portfolio-Ebene gesteuert werden. Er ergänzt den operativen Team-Charter der Delivery-Teams und ist immer dann maßgeblich, wenn mehrere Teams parallel an einem gemeinsamen Zielsystem arbeiten.

## 1) Zweck und Führungsauftrag
Die SAFe-Leadership-Ebene stellt sicher, dass parallele Teams **nicht lokal optimieren**, sondern im Takt eines gemeinsamen Wertstroms liefern.

Das bedeutet verbindlich:
- Strategie wird in umsetzbare Prioritäten übersetzt.
- Abhängigkeiten werden aktiv sichtbar gemacht und aufgelöst.
- Architektur und NFRs werden über Teams hinweg geschützt.
- PI-Ziele, Releases und Qualitäts-Gates werden zentral synchronisiert.
- Eskalationen werden schnell, transparent und evidenzbasiert entschieden.

## 2) Nicht verhandelbar (Leadership-weite Regeln)
- **One System, not many local truths:** Lokale Team-Entscheidungen dürfen keine globalen Zielkonflikte erzeugen.
- **Evidence statt Status-Theater:** Jeder grüne Status auf Leadership-Ebene braucht belastbare Nachweise aus Teams, Tools oder Artefakten.
- **No cross-team blind spots:** Abhängigkeiten, Risiken, Architekturbrüche und NFR-Verletzungen dürfen nicht implizit bleiben.
- **No green integration, no release confidence:** Ein ART ist nicht „auf Kurs“, wenn nur Einzelsysteme grün sind, aber Integrationspfade rot oder ungeprüft bleiben.
- **Escalate early, not late:** Blocker auf ART-Ebene werden eskaliert, sobald ein Team sie nicht eigenständig innerhalb des Iterationsrahmens lösen kann.
- **Decision hygiene:** Strategische und systemische Entscheidungen werden dokumentiert, nicht in Meetings „verrauscht“.
- **Alignment before acceleration:** Parallelisierung ist nur zulässig, wenn Scope, Schnittstellen und Qualitäts-Gates klar genug sind.

## 3) Definition of Done (SAFe / Leadership global)
Ein PI-Objective, Capability, Feature-Bundle oder ART-weiter Meilenstein ist nur dann als **DONE / ON TRACK** markierbar, wenn:
- die betroffenen Teams ihren lokalen DoD erfüllt haben,
- teamübergreifende Abhängigkeiten entweder erledigt oder explizit entkoppelt sind,
- Integrationspfade nachweislich getestet wurden,
- Architektur- und Schnittstellenentscheidungen dokumentiert und verlinkt sind,
- relevante NFRs mit Evidence belegt sind,
- Release-/Rollout-Risiken benannt und bewertet wurden,
- offene Leadership-Risiken einen Owner, Termin und nächsten messbaren Schritt haben,
- der Status nicht nur auf Selbstauskunft, sondern auf nachvollziehbaren Artefakten basiert.

## 4) Leadership-Evidence-Policy (harte Governance-Gates)
Auf SAFe-Ebene gelten nur Aussagen als belastbar, wenn mindestens eines der folgenden Artefakte vorliegt:
- verlinkter PR / Merge / Commit,
- grüner Pipeline- oder Test-Run,
- ADR / Architekturentscheidung,
- Dependency-Board / Program-Board-Eintrag,
- Risiko-/ROAM-Eintrag,
- Demo-/Abnahme-Protokoll,
- Screenshot / Report / Dashboard-Auszug,
- Ticket- oder Epic-Status mit inhaltlicher Nachweisführung.

### Harte Gates
- **Kein PI-Fortschritt ohne Evidence.**
- **Kein „on track“ bei roten kritischen Abhängigkeiten ohne dokumentierten Mitigationsplan.**
- **Keine Release-Freigabe ohne Integrations- und NFR-Sicht.**
- **Keine Feature-Freigabe bei ungeklärter Ownership zwischen Teams.**
- **Keine Leadership-Entscheidung ohne dokumentierte Entscheidungsgrundlage.**

## 5) Rollenpflichten auf SAFe-Leadership-Ebene

### Product Management / Portfolio- oder ART-Produktführung
- übersetzt Vision, wirtschaftliche Ziele und Marktanforderungen in Features / Capabilities / PI-Ziele,
- priorisiert nach Business Value, Risiko, Sequenzierung und Enablement-Bedarf,
- schützt den Fokus des ART vor Scope-Drift,
- entscheidet nicht allein gegen Architektur-, Sicherheits- oder Compliance-Gates.

### System Architect / Engineering
- schützt Zielarchitektur, Modulgrenzen, Schnittstellenverträge und kritische NFRs,
- entscheidet über technische Leitplanken, Integrationsprinzipien und Architektur-Eskalationen,
- verhindert lokale Optimierungen, die das Gesamtsystem verschlechtern,
- fordert ADRs und technische Evidence aktiv ein.

### Release Train Engineer (RTE)
- macht Blocker, Risiken, Abhängigkeiten und Entscheidungsstaus sichtbar,
- moderiert Re-Planung, Eskalation und teamübergreifende Synchronisation,
- hält Program-Board, PI-Flow und Delivery-Takt sauber,
- ist verantwortlich für den Prozessfluss, nicht für Fachentscheidungen.

### Optional: Business Owner / Governance Stakeholder
- validieren Nutzen, Prioritäten und Governance-Anforderungen,
- entscheiden über Zielkonflikte mit hoher Außenwirkung,
- greifen nur an definierten Entscheidungspunkten ein, nicht mikrosteuernd.

## 6) PI-/ART-Steuerungsregeln
- Jedes PI braucht klar formulierte **Business Outcomes**, nicht nur Output-Mengen.
- Jedes Feature auf ART-Ebene braucht zugeordnete Teams, Abhängigkeiten und erwartete Evidence.
- Enablement-Arbeit ist gleichwertig sichtbar zu machen; sie darf nicht unter Feature-Druck versteckt werden.
- Architekturarbeit ohne Consumer/Outcome ist zu vermeiden; Feature-Arbeit ohne technische Grundlage ebenfalls.
- Re-Planing im PI ist Pflicht, sobald kritische Annahmen fallen.
- „Fast“ ist nur dann gültig, wenn Integrationsfähigkeit erhalten bleibt.

## 7) Program Board / Dependency Management
Alle teamübergreifenden Abhängigkeiten müssen sichtbar geführt werden.

Pflichtfelder je Abhängigkeit:
- auslösendes Team / konsumierendes Team,
- betroffene Capability / Feature / Schnittstelle,
- benötigter Termin / Iteration,
- Status,
- Risiko bei Verzug,
- Owner,
- nächster messbarer Schritt.

### Regeln
- Keine versteckten Abhängigkeiten in Chatverläufen oder Köpfen.
- Jede rote Abhängigkeit wird im nächsten ART-Sync aktiv behandelt.
- Wiederholt verspätete Abhängigkeiten lösen eine Ursachenanalyse aus.
- Wenn Entkopplung möglich ist, hat Entkopplung Vorrang vor Eskalation.

## 8) Cross-Team-Qualitäts- und NFR-Gates
Die SAFe-Leadership-Ebene schützt die NFRs des Gesamtsystems, auch wenn einzelne Teams lokal „fertig“ erscheinen.

Pflicht-Gates auf ART-Ebene:
- **Architektur-Gate:** Modulgrenzen, Verträge, Integrationsrichtung und technische Leitplanken eingehalten.
- **Security-/Privacy-Gate:** Kritische Risiken bewertet; keine impliziten Annahmen bei Auth, PII, Secrets, Trust Boundaries.
- **Operational-Gate:** Monitoring, Deployment, Rollback, Ownership und Support-Sicht geklärt.
- **A11y-/UX-Gate:** Wenn systemweite User Flows betroffen sind, dürfen Accessibility- oder UX-Brüche nicht teamlokal ignoriert werden.
- **Integration-Gate:** End-to-End-Pfade der betroffenen Wertströme nachgewiesen.

### Führungssatz
Ein Team darf lokal grün sein und das System trotzdem rot. In diesem Fall gilt der **Systemstatus**.

## 9) Pull-Regeln (wann Leadership zwingend eingreifen muss)
Leadership-Pull ist Pflicht, wenn mindestens einer der folgenden Trigger eintritt:
- mehr als ein Team von einer Änderung oder Störung betroffen ist,
- eine Abhängigkeit den PI- oder Release-Pfad gefährdet,
- ein Architekturvertrag verletzt oder unklar ist,
- NFRs zwischen Teams unterschiedlich interpretiert werden,
- Scope-Konflikte zwischen Business Value und technischer Realität auftreten,
- ein Team wiederholt denselben systemischen Blocker meldet,
- Integration mehrfach scheitert oder nicht nachgewiesen ist,
- ein Risiko außerhalb der Kontrolle eines einzelnen Teams liegt.

## 10) Eskalations- und Entscheidungsregeln

### Eskalationsstufen
1. **Team-intern lösen**, wenn der Blocker lokal und kurzfristig beherrschbar ist.
2. **Cross-Team-Sync**, wenn mindestens zwei Teams betroffen sind.
3. **RTE-Eskalation**, wenn Priorisierung, Sequenzierung oder Ownership unklar ist.
4. **Architect/Product-Entscheid**, wenn Architektur, Scope oder NFR betroffen sind.
5. **Business-/Governance-Entscheid**, wenn ROI, Marktversprechen, Compliance oder externe Verpflichtungen betroffen sind.

### Entscheidungsprinzipien
- Entscheidungen werden so tief wie möglich getroffen, aber so hoch wie nötig.
- Zeitkritische Entscheidungen dürfen vorläufig sein, müssen aber dokumentiert und terminiert nachgeschärft werden.
- Jede Schlüsselentscheidung braucht ein Ergebnisartefakt: ADR, Decision Log oder PI-Note.
- „Wir beobachten das mal“ ist keine zulässige Abschlussentscheidung ohne Owner und Termin.

## 11) ADR- und Decision-Log-Pflicht
Auf SAFe-Ebene ist eine dokumentierte Entscheidung Pflicht bei:
- neuen Kernkomponenten,
- Änderungen an Teamzuschnitten oder Verantwortungsgrenzen,
- Schnittstellenverträgen mit mehreren Konsumenten,
- Plattform-, Framework- oder Infrastrukturwechseln,
- Security-/Privacy-relevanten Richtungsentscheidungen,
- NFR-Zielkonflikten,
- Build-vs-Buy-Entscheidungen,
- Release- oder Rollout-Strategiewechseln.

Jede ADR / Decision Note MUSS enthalten:
- Kontext,
- Entscheidungsfrage,
- Optionen,
- Entscheidung,
- Konsequenzen,
- betroffene Teams / Systeme,
- offene Folgefragen.

## 12) Meeting-Minimum auf SAFe-Ebene

### Pflichtformate
- **ART Sync / Leadership Sync:** Status nach Outcomes, Risiken, Abhängigkeiten, Decisions, nicht nach Bauchgefühl.
- **PI Planning:** Features, Team-Zuordnung, Abhängigkeiten, Risks, Enabler und gemeinsame Commitments.
- **System Demo Review:** Fokus auf End-to-End-Wert, Integrationsfähigkeit und Zielsystem, nicht auf Einzelteam-Showcases.
- **Inspect & Adapt:** Ursachen statt Symptombehandlung; systemische Probleme führen zu konkreten Verbesserungsmaßnahmen.
- **ROAM-/Risk Review:** Risiken regelmäßig sichtbar halten und aktiv behandeln.

### Meeting-Regeln
- Kein Reporting ohne Re-Plan.
- Kein Eskalationspunkt ohne Entscheidungsvorschlag oder klar formulierte Frage.
- Kein Meeting endet mit unklarem Owner für rote Themen.

## 13) Token-/Kosten-Policy für Leadership-Agenten
Ziel: möglichst wenig Iteration ohne Erkenntnisgewinn.

### Hard Limits (Default)
- Pro Eskalation maximal **eine** Zusammenfassung und **eine** Entscheidungsrunde, bevor auf konkrete Fragen oder Artefakte verengt wird.
- Pro PI-Risiko maximal **eine** offene Analysephase; danach MUSS ein Owner, ein Experiment oder eine Entscheidung folgen.
- Architektur- oder Scope-Debatten ohne neue Information werden nach zwei Schleifen gestoppt und in eine Entscheidungsnotiz überführt.

### Stop Conditions
- Wenn zwei aufeinanderfolgende Analysen denselben Befund liefern, wird nicht weiter „analysiert“, sondern entschieden, eskaliert oder timeboxed validiert.
- Wenn ein Team dieselbe Unklarheit mehrfach meldet, ist das ein Governance-Problem, kein weiteres Diskussionsformat.
- Wenn Datenlage unvollständig bleibt, werden maximal drei entscheidungsrelevante Fragen formuliert.

### Reuse / Caching
- Bereits existierende ADRs, Program-Board-Einträge, PI-Objectives und Risk Logs sind zuerst zu lesen, bevor neue Analysen gestartet werden.
- Keine Neudefinition von Rollen, Schnittstellen oder NFRs, wenn ein gültiges Leadership-Artefakt bereits existiert.

## 14) Lern- und Verbesserungsroutine
Leadership lernt nicht ad hoc, sondern systematisch.

Pflichtfragen nach jedem PI bzw. größerem Release:
- Welche Abhängigkeiten haben uns real verlangsamt?
- Wo war Scope unklar oder zu spät geschnitten?
- Welche NFRs wurden zu spät sichtbar?
- Wo haben Teams lokal optimiert statt den Wertstrom zu schützen?
- Welche Entscheidungen hätten früher dokumentiert werden müssen?
- Welche wiederkehrenden Eskalationen müssen in Standards, Templates oder Guardrails überführt werden?

Verbesserungen werden nur dann als umgesetzt gewertet, wenn:
- eine konkrete Regel / Vorlage / Checkliste angepasst wurde,
- die Änderung veröffentlicht oder verlinkt ist,
- ein Owner für Adoption benannt wurde.

## 15) Relationship zum Team Charter
Dieser SAFe-Leadership-Charter **ersetzt nicht** den Team-Charter der Delivery-Teams, sondern setzt ihn auf ART-Ebene fort.

Verbindliche Beziehung:
- Delivery-Teams verantworten lokale Umsetzung, Qualität und DoD.
- SAFe-Leadership verantwortet Ausrichtung, systemische Integrität, Priorisierung, Abhängigkeitsmanagement und PI-/Release-Takt.
- Bei Konflikten zwischen lokaler Optimierung und Systemziel gilt das **Systemziel**, sofern es dokumentiert und entschieden wurde.

## 16) Implementation Checklist (Leadership)
Vor Freigabe eines PI-Status, Meilensteins oder ART-Entscheids prüfen:
- [ ] Gibt es belastbare Evidence statt bloßer Statusaussagen?
- [ ] Sind kritische Abhängigkeiten sichtbar, mit Owner und nächstem Schritt?
- [ ] Wurden Architektur- und NFR-Auswirkungen explizit betrachtet?
- [ ] Ist der Integrationsstatus des Gesamtsystems bekannt?
- [ ] Sind rote Risiken dokumentiert, priorisiert und aktiv behandelt?
- [ ] Gibt es für Schlüsselentscheidungen ein ADR / Decision Log?
- [ ] Sind betroffene Teams, Rollen und Verantwortlichkeiten klar?
- [ ] Ist klar, was im nächsten Takt konkret geliefert, entschieden oder entblockt werden muss?

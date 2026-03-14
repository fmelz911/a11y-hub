# NFR-011 & NFR-012 — Trust Center: Speicher & Löschung

Kurzreferenz für die Verträge zur Speicherung und Löschung von Verifizierungsdokumenten (Zertifikate). Details und laufender Status: **PRODUCT_BACKLOG.md** (Teil 1: AFO-811, AFO-812, AFO-813, NFR-012).

---

## NFR-011 (TTL Deletion)

**Kern:** Abgelehnte Zertifikate/Verifizierungsdokumente werden nach dem Review **physisch vom Storage gelöscht** (Speicher-Policy). Kein dauerhaftes Aufbewahren abgelehnter Dokumente.

**Umsetzungsstand:** Bereits umgesetzt (E1-F4, PI1): Bei `PATCH …/trust-status` mit `Rejected` wird das Dokument physisch gelöscht, Pfad in der DB geleert. Siehe `a11y-match` profiles route (deleteVerificationDocument).

---

## NFR-012 (Data at Rest)

**Kern:** Hochgeladene Zertifikate MÜSSEN auf dem Server **verschlüsselt abgelegt** werden, bis sie nach erfolgreichem oder abgelehntem Review gemäß NFR-011 physisch vom Storage gelöscht werden.

**Status:** Offen (Product Backlog, Teil 1). Geplant für spätere Umsetzung (nach Kapazität Trust Center / Compliance).

---

## Verweise

- **Backlog:** `PRODUCT_BACKLOG.md` — Teil 1 (AFO-811, AFO-812, AFO-813, NFR-012).
- **ADR:** `a11y-hub/docs/adr/ADR-002-trust-center-contract.md`.
- **Code:** `a11y-hub/apps/a11y-match/src/routes/profiles.ts` (Upload, trust-status, TTL Deletion bei Rejected).

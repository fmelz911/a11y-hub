/**
 * Taxonomie-Terms seed (DRY, aus Seitenstruktur Games_A11y).
 */
import type { Database } from 'sql.js';

const TERMS: { taxonomy: string; slug: string; name: string }[] = [
  { taxonomy: 'genre', slug: 'action-abenteuer', name: 'Action & Abenteuer' },
  { taxonomy: 'genre', slug: 'rpg-adventure', name: 'Rollenspiele (RPG & Adventure)' },
  { taxonomy: 'genre', slug: 'strategie-simulation', name: 'Strategie & Simulation' },
  { taxonomy: 'genre', slug: 'raetsel-geschick', name: 'Rätsel & Geschicklichkeit' },
  { taxonomy: 'genre', slug: 'sport-rennspiele', name: 'Sport & Rennspiele' },
  { taxonomy: 'genre', slug: 'party-multiplayer', name: 'Party & Multiplayer' },
  { taxonomy: 'plattform', slug: 'pc', name: 'PC' },
  { taxonomy: 'plattform', slug: 'mac', name: 'Mac' },
  { taxonomy: 'plattform', slug: 'playstation', name: 'PlayStation' },
  { taxonomy: 'plattform', slug: 'xbox', name: 'Xbox' },
  { taxonomy: 'plattform', slug: 'switch', name: 'Switch' },
  { taxonomy: 'plattform', slug: 'ios', name: 'iOS' },
  { taxonomy: 'plattform', slug: 'android', name: 'Android' },
  { taxonomy: 'spieltyp', slug: 'brettspiele', name: 'Brettspiele' },
  { taxonomy: 'spieltyp', slug: 'kartenspiele', name: 'Kartenspiele' },
  { taxonomy: 'spieltyp', slug: 'wuerfelspiele', name: 'Würfelspiele' },
  { taxonomy: 'spieltyp', slug: 'partyspiele', name: 'Partyspiele' },
  { taxonomy: 'fokus_kleinkind', slug: 'tast-fuehl', name: 'Tast-/Fühlspiele' },
  { taxonomy: 'fokus_kleinkind', slug: 'hoer-klang', name: 'Hör-/Klangspiele' },
  { taxonomy: 'fokus_kleinkind', slug: 'bewegung-motorik', name: 'Bewegungs-/Motorikspiele' },
  { taxonomy: 'barriere_feature', slug: 'audio-tts', name: 'Audio: Menüvorlesung/TTS, Audiocues' },
  { taxonomy: 'barriere_feature', slug: 'sichtbarkeit', name: 'Sichtbarkeit: Kontrast, Schrift, Farbenblind-Modi' },
  { taxonomy: 'barriere_feature', slug: 'steuerung', name: 'Steuerung: Remapping, Eingabealternativen' },
  { taxonomy: 'barriere_feature', slug: 'fortschritt-tempo', name: 'Fortschritt/Tempo: Schwierigkeit, Speichern, Pause' },
];

export function seedTerms(database: Database): void {
  const check = database.prepare('SELECT 1 FROM terms LIMIT 1');
  if (check.step()) {
    check.free();
    return; // already seeded
  }
  check.free();

  const stmt = database.prepare('INSERT OR IGNORE INTO terms (id, taxonomy, slug, name) VALUES (?, ?, ?, ?)');
  for (const t of TERMS) {
    const id = crypto.randomUUID();
    stmt.bind([id, t.taxonomy, t.slug, t.name]);
    stmt.step();
    stmt.reset();
  }
  stmt.free();
}

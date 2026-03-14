/**
 * SQLite schema — Spiele (CPT), Taxonomien, game_terms.
 * Snacks / A11y Tech Guide.
 */
import type { Database } from 'sql.js';

const MEDIENART_SQL = "'Videospiel','Brett_Gesellschaft','Kleinkind'";
const SPIELBARKEIT_SQL = "'blind_spielbar','sehrest_benoetigt'";

export function runMigrations(db: Database): void {
  db.run(`
    CREATE TABLE IF NOT EXISTS games (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      kurzbeschreibung TEXT NOT NULL,
      medienart TEXT NOT NULL CHECK(medienart IN (${MEDIENART_SQL})),
      altersfreigabe INTEGER NOT NULL CHECK(altersfreigabe IN (0, 6, 12, 16, 18)),
      spielbarkeit_sehen TEXT NOT NULL CHECK(spielbarkeit_sehen IN (${SPIELBARKEIT_SQL})),
      bezug_quelle TEXT NOT NULL,
      multiplayer INTEGER,
      spieleranzahl TEXT,
      spieldauer TEXT,
      komplexitaet TEXT,
      sprache_audio TEXT,
      hinweise_blind TEXT,
      taktiles_material INTEGER,
      audio_only INTEGER,
      published_at TEXT,
      created_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_games_medienart ON games(medienart)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_games_published ON games(published_at)`);

  db.run(`
    CREATE TABLE IF NOT EXISTS terms (
      id TEXT PRIMARY KEY,
      taxonomy TEXT NOT NULL,
      slug TEXT NOT NULL,
      name TEXT NOT NULL,
      UNIQUE(taxonomy, slug)
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_terms_taxonomy ON terms(taxonomy)`);

  db.run(`
    CREATE TABLE IF NOT EXISTS game_terms (
      game_id TEXT NOT NULL,
      term_id TEXT NOT NULL,
      PRIMARY KEY (game_id, term_id),
      FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
      FOREIGN KEY (term_id) REFERENCES terms(id)
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_game_terms_game ON game_terms(game_id)`);

  // E5-F1: Öffentliche Foren-Threads
  db.run(`
    CREATE TABLE IF NOT EXISTS forum_threads (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      author_user_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'visible' CHECK(status IN ('visible', 'hidden')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_forum_threads_status ON forum_threads(status)`);
  db.run(`
    CREATE TABLE IF NOT EXISTS forum_posts (
      id TEXT PRIMARY KEY,
      thread_id TEXT NOT NULL,
      author_user_id TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (thread_id) REFERENCES forum_threads(id) ON DELETE CASCADE
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_forum_posts_thread ON forum_posts(thread_id)`);

  // AFO-902/903/905: App-Listing; AFO-904: premium_until für Sponsoring
  db.run(`
    CREATE TABLE IF NOT EXISTS apps (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      vendor_user_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'published')),
      compliance_document_path TEXT,
      published_at TEXT,
      premium_until TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_apps_vendor ON apps(vendor_user_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_apps_status ON apps(status)`);
  try {
    const info = db.exec("PRAGMA table_info(apps)");
    const hasPremium = info[0]?.values?.some((row: unknown[]) => (row as unknown[])[1] === 'premium_until');
    if (!hasPremium) {
      db.run('ALTER TABLE apps ADD COLUMN premium_until TEXT');
    }
  } catch {
    // ignore
  }
}

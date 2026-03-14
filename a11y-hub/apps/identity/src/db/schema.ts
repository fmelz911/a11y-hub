/**
 * SQLite schema for Identity (Team Badfellas).
 * Works with sql.js (no native bindings).
 */
import type { Database } from 'sql.js';

const ACCOUNT_TYPES_SQL = "'Auftraggeber','Experte','Influencer','Endnutzer','TechVendor'";

export function runMigrations(db: Database): void {
  db.run(`
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      account_type TEXT NOT NULL CHECK(account_type IN (${ACCOUNT_TYPES_SQL})),
      display_name TEXT,
      created_at TEXT NOT NULL
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_accounts_email ON accounts(email)`);
  db.run(`CREATE TABLE IF NOT EXISTS migration_version (version INTEGER PRIMARY KEY)`);
  // Einmal-Migration AFO-901: TechVendor zu account_type hinzufügen (bestehende DBs)
  try {
    const ver = db.exec("SELECT version FROM migration_version LIMIT 1");
    const currentVersion = ver.length > 0 && ver[0].values.length > 0 ? (ver[0].values[0] as number[])[0] : 0;
    if (currentVersion < 2) {
      db.run(`CREATE TABLE accounts_new (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        account_type TEXT NOT NULL CHECK(account_type IN (${ACCOUNT_TYPES_SQL})),
        display_name TEXT,
        created_at TEXT NOT NULL
      )`);
      db.run('INSERT INTO accounts_new SELECT id, email, password_hash, account_type, display_name, created_at FROM accounts');
      db.run('DROP TABLE accounts');
      db.run('ALTER TABLE accounts_new RENAME TO accounts');
      db.run('CREATE INDEX IF NOT EXISTS idx_accounts_email ON accounts(email)');
      db.run('INSERT OR REPLACE INTO migration_version (version) VALUES (2)');
    }
  } catch {
    // ignore
  }

  // Cookie/Consent (DSGVO) — Badfellas E1-F3
  db.run(`
    CREATE TABLE IF NOT EXISTS consent (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      consent_token TEXT,
      necessary INTEGER NOT NULL DEFAULT 1,
      preferences INTEGER NOT NULL DEFAULT 0,
      statistics INTEGER NOT NULL DEFAULT 0,
      marketing INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_consent_user_id ON consent(user_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_consent_token ON consent(consent_token)`);
}

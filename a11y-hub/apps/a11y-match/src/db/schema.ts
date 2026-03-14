/**
 * SQLite schema — A11y Match (Rockstars): Profile, Trust, Projektbörse.
 */
import type { Database } from 'sql.js';

const LEVELS = "'Junior','Senior','Professional'";
const STATUSES = "'Pending','Verified','Rejected'";
const TIERS = "'Free','Premium'";

export function runMigrations(db: Database): void {
  db.run(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE,
      experience_level TEXT NOT NULL CHECK(experience_level IN (${LEVELS})),
      trust_status TEXT NOT NULL DEFAULT 'Pending' CHECK(trust_status IN (${STATUSES})),
      monetization_tier TEXT NOT NULL DEFAULT 'Free' CHECK(monetization_tier IN (${TIERS})),
      verification_document_path TEXT,
      verification_submitted_at TEXT,
      reviewed_at TEXT,
      reviewed_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_profiles_trust_status ON profiles(trust_status)`);

  // AFO-813: Audit-Trail für manuelle Freigabe/Ablehnung
  db.run(`
    CREATE TABLE IF NOT EXISTS trust_status_audit (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      from_status TEXT NOT NULL,
      to_status TEXT NOT NULL,
      changed_by TEXT NOT NULL,
      changed_at TEXT NOT NULL,
      FOREIGN KEY (profile_id) REFERENCES profiles(id)
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_trust_status_audit_profile ON trust_status_audit(profile_id)`);

  // Backfill tier for existing DBs created before tier existed
  try {
    const info = db.exec('PRAGMA table_info(profiles)');
    const rows = info[0]?.values ?? [];
    const hasTier = rows.some((row: unknown[]) => row[1] === 'monetization_tier');
    if (!hasTier) {
      db.run('ALTER TABLE profiles ADD COLUMN monetization_tier TEXT NOT NULL DEFAULT \'Free\'');
    }
  } catch {
    // ignore
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      created_by TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'closed', 'assigned')),
      budget_min REAL,
      budget_max REAL,
      deadline TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_projects_created_by ON projects(created_by)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status)`);

  db.run(`
    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      applicant_user_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected')),
      message TEXT,
      broker_fee_amount REAL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id),
      UNIQUE(project_id, applicant_user_id)
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_applications_project ON applications(project_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_applications_applicant ON applications(applicant_user_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_applications_created_at ON applications(created_at)`);

  // Marktplatz (AFO-701, AFO-704, AFO-810, AFO-904 AppSponsoring)
  const PRODUCT_TYPES_SQL = "'course','template','AppSponsoring'";
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      product_type TEXT NOT NULL CHECK(product_type IN (${PRODUCT_TYPES_SQL})),
      price_cents INTEGER NOT NULL CHECK(price_cents >= 0),
      created_by TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'published')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_products_created_by ON products(created_by)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_products_status ON products(status)`);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      buyer_user_id TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      platform_fee_cents INTEGER NOT NULL,
      seller_amount_cents INTEGER NOT NULL,
      seller_user_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'completed', 'failed')),
      stripe_payment_intent_id TEXT,
      app_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_user_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_orders_seller ON orders(seller_user_id)`);

  // Migration: bestehende DBs — product_type um AppSponsoring erweitern, orders.app_id, Seed-Produkt
  db.run(`CREATE TABLE IF NOT EXISTS migration_version (version INTEGER PRIMARY KEY)`);
  try {
    const verRows = db.exec('SELECT version FROM migration_version LIMIT 1');
    const currentVersion = verRows.length > 0 && verRows[0].values.length > 0 ? (verRows[0].values[0] as number[])[0] : 0;
    if (currentVersion < 2) {
      db.run(`CREATE TABLE products_new (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        product_type TEXT NOT NULL CHECK(product_type IN (${PRODUCT_TYPES_SQL})),
        price_cents INTEGER NOT NULL CHECK(price_cents >= 0),
        created_by TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'published')),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`);
      db.run(`INSERT INTO products_new SELECT id, title, description, product_type, price_cents, created_by, status, created_at, updated_at FROM products`);
      db.run('DROP TABLE products');
      db.run('ALTER TABLE products_new RENAME TO products');
      db.run('CREATE INDEX IF NOT EXISTS idx_products_created_by ON products(created_by)');
      db.run('CREATE INDEX IF NOT EXISTS idx_products_status ON products(status)');
      const info = db.exec("PRAGMA table_info(orders)");
      const hasAppId = info[0]?.values?.some((row: unknown[]) => (row as unknown[])[1] === 'app_id');
      if (!hasAppId) {
        db.run('ALTER TABLE orders ADD COLUMN app_id TEXT');
      }
      const now = new Date().toISOString();
      const ins = db.prepare(`INSERT OR IGNORE INTO products (id, title, description, product_type, price_cents, created_by, status, created_at, updated_at)
        VALUES ('app-sponsoring-premium', 'Premium-App-Platzierung', 'Gebührenpflichtige Premium-Platzierung für Ihre App im Tech Guide (AFO-904).', 'AppSponsoring', 990, 'system', 'published', ?, ?)`);
      ins.bind([now, now]);
      ins.step();
      ins.free();
      db.run('INSERT OR REPLACE INTO migration_version (version) VALUES (2)');
    }
  } catch {
    // ignore
  }
}

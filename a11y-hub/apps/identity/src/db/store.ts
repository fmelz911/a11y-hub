/**
 * Identity store — SQLite via sql.js (pure JS, no native build).
 * Team Badfellas.
 */
import initSqlJs, { type Database } from 'sql.js';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { runMigrations } from './schema.js';
import type { Account, AccountType, ConsentPreferences, ConsentRecord } from '../types.js';

const DEFAULT_PATH = 'data/identity.sqlite';

export interface StoredAccount {
  id: string;
  email: string;
  password_hash: string;
  account_type: AccountType;
  display_name: string | null;
  created_at: string;
}

let db: Database | null = null;

/** Nur für Tests: Singleton zurücksetzen. */
export function resetDb(): void {
  db = null;
}

export async function getDb(): Promise<Database> {
  if (!db) {
    const path = process.env.DATABASE_PATH || DEFAULT_PATH;
    const dir = dirname(path);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    const SQL = await initSqlJs();
    if (existsSync(path)) {
      const buf = readFileSync(path);
      db = new SQL.Database(buf);
    } else {
      db = new SQL.Database();
    }
    runMigrations(db);
    // Persist on close (we'll save after each write for simplicity)
    const save = () => {
      if (db) {
        const data = db.export();
        writeFileSync(path, Buffer.from(data));
      }
    };
    (db as Database & { _save?: () => void })._save = save;
  }
  return db;
}

function saveDb(): void {
  const d = db as Database & { _save?: () => void } | null;
  if (d?._save) d._save();
}

function rowToAccount(row: StoredAccount): Account {
  return {
    id: row.id,
    email: row.email,
    accountType: row.account_type,
    displayName: row.display_name ?? undefined,
    createdAt: row.created_at,
  };
}

export async function createAccount(
  id: string,
  email: string,
  passwordHash: string,
  accountType: AccountType,
  createdAt: string,
  displayName?: string
): Promise<Account> {
  const database = await getDb();
  const stmt = database.prepare(
    `INSERT INTO accounts (id, email, password_hash, account_type, display_name, created_at) VALUES (?, ?, ?, ?, ?, ?)`
  );
  stmt.bind([id, email, passwordHash, accountType, displayName ?? null, createdAt]);
  stmt.step();
  stmt.free();
  saveDb();
  return rowToAccount({
    id,
    email,
    password_hash: passwordHash,
    account_type: accountType,
    display_name: displayName ?? null,
    created_at: createdAt,
  });
}

function rowFromGet(obj: Record<string, string | number | null>): StoredAccount {
  return {
    id: String(obj.id),
    email: String(obj.email),
    password_hash: String(obj.password_hash),
    account_type: String(obj.account_type) as AccountType,
    display_name: obj.display_name != null ? String(obj.display_name) : null,
    created_at: String(obj.created_at),
  };
}

export async function getAccountByEmail(
  email: string
): Promise<(StoredAccount & Account) | null> {
  const database = await getDb();
  const stmt = database.prepare(
    `SELECT id, email, password_hash, account_type, display_name, created_at FROM accounts WHERE email = ?`
  );
  stmt.bind([email.trim().toLowerCase()]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as Record<string, string | number | null>;
  stmt.free();
  const stored = rowFromGet(row);
  return { ...rowToAccount(stored), ...stored };
}

export async function getAccountById(id: string): Promise<Account | null> {
  const database = await getDb();
  const stmt = database.prepare(
    `SELECT id, email, password_hash, account_type, display_name, created_at FROM accounts WHERE id = ?`
  );
  stmt.bind([id]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as Record<string, string | number | null>;
  stmt.free();
  return rowToAccount(rowFromGet(row));
}

// --- Consent (DSGVO E1-F3) ---
export async function saveConsent(
  id: string,
  prefs: ConsentPreferences,
  now: string,
  options: { userId?: string; consentToken?: string }
): Promise<ConsentRecord> {
  const database = await getDb();
  const stmt = database.prepare(
    `INSERT INTO consent (id, user_id, consent_token, necessary, preferences, statistics, marketing, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  stmt.bind([
    id,
    options.userId ?? null,
    options.consentToken ?? null,
    prefs.necessary ? 1 : 0,
    prefs.preferences ? 1 : 0,
    prefs.statistics ? 1 : 0,
    prefs.marketing ? 1 : 0,
    now,
    now,
  ]);
  stmt.step();
  stmt.free();
  saveDb();
  return {
    id,
    userId: options.userId,
    consentToken: options.consentToken,
    necessary: prefs.necessary,
    preferences: prefs.preferences,
    statistics: prefs.statistics,
    marketing: prefs.marketing,
    createdAt: now,
    updatedAt: now,
  };
}

export async function getConsentByUserId(userId: string): Promise<ConsentRecord | null> {
  const database = await getDb();
  const stmt = database.prepare(
    `SELECT id, user_id, consent_token, necessary, preferences, statistics, marketing, created_at, updated_at
     FROM consent WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1`
  );
  stmt.bind([userId]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as Record<string, string | number | null>;
  stmt.free();
  return rowToConsent(row);
}

export async function getConsentByToken(consentToken: string): Promise<ConsentRecord | null> {
  const database = await getDb();
  const stmt = database.prepare(
    `SELECT id, user_id, consent_token, necessary, preferences, statistics, marketing, created_at, updated_at
     FROM consent WHERE consent_token = ? ORDER BY updated_at DESC LIMIT 1`
  );
  stmt.bind([consentToken]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as Record<string, string | number | null>;
  stmt.free();
  return rowToConsent(row);
}

function rowToConsent(r: Record<string, string | number | null>): ConsentRecord {
  return {
    id: String(r.id),
    userId: r.user_id != null ? String(r.user_id) : undefined,
    consentToken: r.consent_token != null ? String(r.consent_token) : undefined,
    necessary: Boolean(r.necessary),
    preferences: Boolean(r.preferences),
    statistics: Boolean(r.statistics),
    marketing: Boolean(r.marketing),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

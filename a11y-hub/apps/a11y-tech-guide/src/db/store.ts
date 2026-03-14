/**
 * Games & Terms store — sql.js (Snacks).
 */
import initSqlJs, { type Database } from 'sql.js';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { runMigrations } from './schema.js';
import { seedTerms } from './seed.js';
import type {
  Game,
  GameWithTerms,
  Term,
  ForumThread,
  ForumPost,
  App,
  Medienart,
  Altersfreigabe,
  SpielbarkeitSehen,
  TaxonomyType,
} from '../types.js';

const DEFAULT_PATH = 'data/a11y-tech-guide.sqlite';

let db: Database | null = null;

export async function getDb(): Promise<Database> {
  if (!db) {
    const path = process.env.DATABASE_PATH || DEFAULT_PATH;
    const dir = dirname(path);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    const SQL = await initSqlJs();
    if (existsSync(path)) {
      db = new SQL.Database(readFileSync(path));
    } else {
      db = new SQL.Database();
    }
    runMigrations(db);
    seedTerms(db);
    (db as Database & { _save?: () => void })._save = () => {
      if (db) writeFileSync(path, Buffer.from(db.export()));
    };
  }
  return db;
}

function saveDb(): void {
  const d = db as (Database & { _save?: () => void }) | null;
  if (d?._save) d._save();
}

function rowToGame(r: Record<string, string | number | null>): Game {
  return {
    id: String(r.id),
    title: String(r.title),
    kurzbeschreibung: String(r.kurzbeschreibung),
    medienart: r.medienart as Medienart,
    altersfreigabe: Number(r.altersfreigabe) as Altersfreigabe,
    spielbarkeit_sehen: r.spielbarkeit_sehen as SpielbarkeitSehen,
    bezug_quelle: String(r.bezug_quelle),
    multiplayer: r.multiplayer != null ? Boolean(r.multiplayer) : null,
    spieleranzahl: r.spieleranzahl != null ? String(r.spieleranzahl) : null,
    spieldauer: r.spieldauer != null ? String(r.spieldauer) : null,
    komplexitaet: r.komplexitaet != null ? String(r.komplexitaet) : null,
    sprache_audio: r.sprache_audio != null ? String(r.sprache_audio) : null,
    hinweise_blind: r.hinweise_blind != null ? String(r.hinweise_blind) : null,
    taktiles_material: r.taktiles_material != null ? Boolean(r.taktiles_material) : null,
    audio_only: r.audio_only != null ? Boolean(r.audio_only) : null,
    published_at: r.published_at != null ? String(r.published_at) : null,
    created_by: r.created_by != null ? String(r.created_by) : null,
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
  };
}

function rowToTerm(r: Record<string, string | null>): Term {
  return {
    id: r.id!,
    taxonomy: r.taxonomy! as TaxonomyType,
    slug: r.slug!,
    name: r.name!,
  };
}

export async function createGame(
  id: string,
  data: {
    title: string;
    kurzbeschreibung: string;
    medienart: Medienart;
    altersfreigabe: Altersfreigabe;
    spielbarkeit_sehen: SpielbarkeitSehen;
    bezug_quelle: string;
    multiplayer?: boolean;
    spieleranzahl?: string;
    spieldauer?: string;
    komplexitaet?: string;
    sprache_audio?: string;
    hinweise_blind?: string;
    taktiles_material?: boolean;
    audio_only?: boolean;
    created_by: string | null;
  },
  termIds: string[],
  now: string
): Promise<GameWithTerms> {
  const database = await getDb();
  const stmt = database.prepare(
    `INSERT INTO games (id, title, kurzbeschreibung, medienart, altersfreigabe, spielbarkeit_sehen, bezug_quelle,
     multiplayer, spieleranzahl, spieldauer, komplexitaet, sprache_audio, hinweise_blind, taktiles_material, audio_only,
     created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  stmt.bind([
    id,
    data.title,
    data.kurzbeschreibung,
    data.medienart,
    data.altersfreigabe,
    data.spielbarkeit_sehen,
    data.bezug_quelle,
    data.multiplayer != null ? (data.multiplayer ? 1 : 0) : null,
    data.spieleranzahl ?? null,
    data.spieldauer ?? null,
    data.komplexitaet ?? null,
    data.sprache_audio ?? null,
    data.hinweise_blind ?? null,
    data.taktiles_material != null ? (data.taktiles_material ? 1 : 0) : null,
    data.audio_only != null ? (data.audio_only ? 1 : 0) : null,
    data.created_by,
    now,
    now,
  ]);
  stmt.step();
  stmt.free();
  for (const termId of termIds) {
    const link = database.prepare('INSERT INTO game_terms (game_id, term_id) VALUES (?, ?)');
    link.bind([id, termId]);
    link.step();
    link.free();
  }
  saveDb();
  return getGameById(id) as Promise<GameWithTerms>;
}

export async function getGameById(id: string): Promise<GameWithTerms | null> {
  const database = await getDb();
  const stmt = database.prepare('SELECT * FROM games WHERE id = ?');
  stmt.bind([id]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const game = rowToGame(stmt.getAsObject() as Record<string, string | number | null>);
  stmt.free();
  const terms = await getTermsForGame(id);
  return { ...game, terms };
}

export async function getTermsForGame(gameId: string): Promise<Term[]> {
  const database = await getDb();
  const stmt = database.prepare(
    'SELECT t.id, t.taxonomy, t.slug, t.name FROM terms t JOIN game_terms gt ON t.id = gt.term_id WHERE gt.game_id = ?'
  );
  stmt.bind([gameId]);
  const out: Term[] = [];
  while (stmt.step()) {
    out.push(rowToTerm(stmt.getAsObject() as Record<string, string | null>));
  }
  stmt.free();
  return out;
}

export type ListGamesFilters = {
  medienart?: Medienart;
  altersfreigabe?: Altersfreigabe;
  spielbarkeit_sehen?: SpielbarkeitSehen;
  publishedOnly?: boolean;
  termIds?: string[];
  limit?: number;
  offset?: number;
};

export async function listGames(filters: ListGamesFilters): Promise<GameWithTerms[]> {
  const { games: list } = await listGamesWithTotal(filters);
  return list;
}

/** Facettensuche: Liste + Gesamtzahl (für "X Ergebnisse" / ARIA Live-Region). */
export async function listGamesWithTotal(filters: ListGamesFilters): Promise<{
  games: GameWithTerms[];
  total: number;
}> {
  const database = await getDb();
  const conditions: string[] = [];
  const params: (string | number)[] = [];
  if (filters.medienart) {
    conditions.push('medienart = ?');
    params.push(filters.medienart);
  }
  if (filters.altersfreigabe !== undefined) {
    conditions.push('altersfreigabe = ?');
    params.push(filters.altersfreigabe);
  }
  if (filters.spielbarkeit_sehen) {
    conditions.push('spielbarkeit_sehen = ?');
    params.push(filters.spielbarkeit_sehen);
  }
  if (filters.publishedOnly) {
    conditions.push('published_at IS NOT NULL');
  }
  if (filters.termIds && filters.termIds.length > 0) {
    const placeholders = filters.termIds.map(() => '?').join(',');
    conditions.push(
      `id IN (SELECT game_id FROM game_terms WHERE term_id IN (${placeholders}) GROUP BY game_id HAVING COUNT(DISTINCT term_id) = ${filters.termIds.length})`
    );
    params.push(...filters.termIds);
  }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const allParams = [...params];

  const countStmt = database.prepare(`SELECT COUNT(*) AS cnt FROM games ${where}`);
  if (allParams.length) countStmt.bind(allParams);
  const total = countStmt.step() ? Number((countStmt.getAsObject() as { cnt: number }).cnt) : 0;
  countStmt.free();

  const limit = Math.min(filters.limit ?? 50, 100);
  const offset = filters.offset ?? 0;
  const listStmt = database.prepare(
    `SELECT * FROM games ${where} ORDER BY updated_at DESC LIMIT ? OFFSET ?`
  );
  listStmt.bind([...allParams, limit, offset]);
  const out: GameWithTerms[] = [];
  while (listStmt.step()) {
    const game = rowToGame(listStmt.getAsObject() as Record<string, string | number | null>);
    const terms = await getTermsForGame(game.id);
    out.push({ ...game, terms });
  }
  listStmt.free();
  return { games: out, total };
}

export async function updateGame(
  id: string,
  data: Partial<{
    title: string;
    kurzbeschreibung: string;
    medienart: Medienart;
    altersfreigabe: Altersfreigabe;
    spielbarkeit_sehen: SpielbarkeitSehen;
    bezug_quelle: string;
    multiplayer: boolean;
    spieleranzahl: string;
    spieldauer: string;
    komplexitaet: string;
    sprache_audio: string;
    hinweise_blind: string;
    taktiles_material: boolean;
    audio_only: boolean;
  }>,
  termIds: string[] | null,
  now: string
): Promise<GameWithTerms | null> {
  const database = await getDb();
  const existing = database.prepare('SELECT id FROM games WHERE id = ?');
  existing.bind([id]);
  if (!existing.step()) {
    existing.free();
    return null;
  }
  existing.free();

  const updates: string[] = ['updated_at = ?'];
  const bind: (string | number | null)[] = [now];
  const fields = [
    'title', 'kurzbeschreibung', 'medienart', 'altersfreigabe', 'spielbarkeit_sehen', 'bezug_quelle',
    'multiplayer', 'spieleranzahl', 'spieldauer', 'komplexitaet', 'sprache_audio', 'hinweise_blind',
    'taktiles_material', 'audio_only',
  ] as const;
  for (const f of fields) {
    const v = data[f];
    if (v === undefined) continue;
    if (f === 'multiplayer' || f === 'taktiles_material' || f === 'audio_only') {
      updates.push(`${f} = ?`);
      bind.push(v ? 1 : 0);
    } else {
      updates.push(`${f} = ?`);
      bind.push(v as string | number);
    }
  }
  bind.push(id);
  const upd = database.prepare(`UPDATE games SET ${updates.join(', ')} WHERE id = ?`);
  upd.bind(bind);
  upd.step();
  upd.free();
  if (termIds !== null) {
    const del = database.prepare('DELETE FROM game_terms WHERE game_id = ?');
    del.bind([id]);
    del.step();
    del.free();
    const ins = database.prepare('INSERT INTO game_terms (game_id, term_id) VALUES (?, ?)');
    for (const tid of termIds) {
      ins.bind([id, tid]);
      ins.step();
      ins.reset();
    }
    ins.free();
  }
  saveDb();
  return getGameById(id);
}

export async function publishGame(id: string, now: string): Promise<GameWithTerms | null> {
  const database = await getDb();
  const stmt = database.prepare('UPDATE games SET published_at = ?, updated_at = ? WHERE id = ?');
  stmt.bind([now, now, id]);
  stmt.step();
  stmt.free();
  saveDb();
  return getGameById(id);
}

export async function getTermById(id: string): Promise<Term | null> {
  const database = await getDb();
  const stmt = database.prepare('SELECT id, taxonomy, slug, name FROM terms WHERE id = ?');
  stmt.bind([id]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const t = rowToTerm(stmt.getAsObject() as Record<string, string | null>);
  stmt.free();
  return t;
}

export async function getTermsByTaxonomy(taxonomy: TaxonomyType): Promise<Term[]> {
  const database = await getDb();
  const stmt = database.prepare('SELECT id, taxonomy, slug, name FROM terms WHERE taxonomy = ? ORDER BY name');
  stmt.bind([taxonomy]);
  const out: Term[] = [];
  while (stmt.step()) {
    out.push(rowToTerm(stmt.getAsObject() as Record<string, string | null>));
  }
  stmt.free();
  return out;
}

export async function getAllTerms(): Promise<Term[]> {
  const database = await getDb();
  const stmt = database.prepare('SELECT id, taxonomy, slug, name FROM terms ORDER BY taxonomy, name');
  const out: Term[] = [];
  while (stmt.step()) {
    out.push(rowToTerm(stmt.getAsObject() as Record<string, string | null>));
  }
  stmt.free();
  return out;
}

function rowToForumThread(r: Record<string, string | null>): ForumThread {
  return {
    id: r.id!,
    title: r.title!,
    authorUserId: r.author_user_id!,
    status: r.status!,
    createdAt: r.created_at!,
    updatedAt: r.updated_at!,
  };
}

function rowToForumPost(r: Record<string, string | null>): ForumPost {
  return {
    id: r.id!,
    threadId: r.thread_id!,
    authorUserId: r.author_user_id!,
    body: r.body!,
    createdAt: r.created_at!,
    updatedAt: r.updated_at!,
  };
}

export async function createForumThread(
  id: string,
  title: string,
  authorUserId: string,
  now: string
): Promise<ForumThread> {
  const database = await getDb();
  const stmt = database.prepare(
    `INSERT INTO forum_threads (id, title, author_user_id, status, created_at, updated_at) VALUES (?, ?, ?, 'visible', ?, ?)`
  );
  stmt.bind([id, title, authorUserId, now, now]);
  stmt.step();
  stmt.free();
  saveDb();
  return rowToForumThread({ id, title, author_user_id: authorUserId, status: 'visible', created_at: now, updated_at: now });
}

export async function listForumThreads(): Promise<ForumThread[]> {
  const database = await getDb();
  const stmt = database.prepare(
    `SELECT id, title, author_user_id, status, created_at, updated_at FROM forum_threads WHERE status = 'visible' ORDER BY updated_at DESC`
  );
  const out: ForumThread[] = [];
  while (stmt.step()) {
    out.push(rowToForumThread(stmt.getAsObject() as Record<string, string | null>));
  }
  stmt.free();
  return out;
}

export async function getForumThreadById(id: string): Promise<ForumThread | null> {
  const database = await getDb();
  const stmt = database.prepare(
    `SELECT id, title, author_user_id, status, created_at, updated_at FROM forum_threads WHERE id = ? AND status = 'visible'`
  );
  stmt.bind([id]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as Record<string, string | null>;
  stmt.free();
  return rowToForumThread(row);
}

export async function createForumPost(
  id: string,
  threadId: string,
  authorUserId: string,
  body: string,
  now: string
): Promise<ForumPost> {
  const database = await getDb();
  const stmt = database.prepare(
    `INSERT INTO forum_posts (id, thread_id, author_user_id, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`
  );
  stmt.bind([id, threadId, authorUserId, body, now, now]);
  stmt.step();
  stmt.free();
  const threadStmt = database.prepare('UPDATE forum_threads SET updated_at = ? WHERE id = ?');
  threadStmt.bind([now, threadId]);
  threadStmt.step();
  threadStmt.free();
  saveDb();
  return rowToForumPost({ id, thread_id: threadId, author_user_id: authorUserId, body, created_at: now, updated_at: now });
}

export async function listForumPostsByThread(threadId: string): Promise<ForumPost[]> {
  const database = await getDb();
  const stmt = database.prepare(
    `SELECT id, thread_id, author_user_id, body, created_at, updated_at FROM forum_posts WHERE thread_id = ? ORDER BY created_at ASC`
  );
  stmt.bind([threadId]);
  const out: ForumPost[] = [];
  while (stmt.step()) {
    out.push(rowToForumPost(stmt.getAsObject() as Record<string, string | null>));
  }
  stmt.free();
  return out;
}

function rowToApp(r: Record<string, string | null>): App {
  return {
    id: r.id!,
    title: r.title!,
    description: r.description!,
    vendorUserId: r.vendor_user_id!,
    status: r.status! as 'draft' | 'published',
    complianceDocumentPath: r.compliance_document_path ?? null,
    publishedAt: r.published_at ?? null,
    premiumUntil: r.premium_until ?? null,
    createdAt: r.created_at!,
    updatedAt: r.updated_at!,
  };
}

export async function createApp(
  id: string,
  title: string,
  description: string,
  vendorUserId: string,
  now: string
): Promise<App> {
  const database = await getDb();
  const stmt = database.prepare(
    `INSERT INTO apps (id, title, description, vendor_user_id, status, created_at, updated_at) VALUES (?, ?, ?, ?, 'draft', ?, ?)`
  );
  stmt.bind([id, title, description, vendorUserId, now, now]);
  stmt.step();
  stmt.free();
  saveDb();
  return rowToApp({
    id,
    title,
    description,
    vendor_user_id: vendorUserId,
    status: 'draft',
    compliance_document_path: null,
    published_at: null,
    premium_until: null,
    created_at: now,
    updated_at: now,
  });
}

export async function getAppById(appId: string): Promise<App | null> {
  const database = await getDb();
  const stmt = database.prepare(
    'SELECT id, title, description, vendor_user_id, status, compliance_document_path, published_at, premium_until, created_at, updated_at FROM apps WHERE id = ?'
  );
  stmt.bind([appId]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as Record<string, string | null>;
  stmt.free();
  return rowToApp(row);
}

export async function listApps(publishedOnly?: boolean): Promise<App[]> {
  const database = await getDb();
  const sql = publishedOnly
    ? "SELECT id, title, description, vendor_user_id, status, compliance_document_path, published_at, premium_until, created_at, updated_at FROM apps WHERE status = 'published' ORDER BY updated_at DESC"
    : 'SELECT id, title, description, vendor_user_id, status, compliance_document_path, published_at, premium_until, created_at, updated_at FROM apps ORDER BY updated_at DESC';
  const stmt = database.prepare(sql);
  const out: App[] = [];
  while (stmt.step()) {
    out.push(rowToApp(stmt.getAsObject() as Record<string, string | null>));
  }
  stmt.free();
  return out;
}

export async function setAppComplianceDocument(appId: string, path: string, now: string): Promise<App | null> {
  const database = await getDb();
  const stmt = database.prepare('UPDATE apps SET compliance_document_path = ?, updated_at = ? WHERE id = ?');
  stmt.bind([path, now, appId]);
  stmt.step();
  stmt.free();
  saveDb();
  return getAppById(appId);
}

export async function publishApp(appId: string, now: string): Promise<App | null> {
  const app = await getAppById(appId);
  if (!app || app.status === 'published') return null;
  if (!app.complianceDocumentPath) return null;
  const database = await getDb();
  const stmt = database.prepare("UPDATE apps SET status = 'published', published_at = ?, updated_at = ? WHERE id = ?");
  stmt.bind([now, now, appId]);
  stmt.step();
  stmt.free();
  saveDb();
  return getAppById(appId);
}

/** AFO-904: Premium-Platzierung bis datum setzen (Aufruf von a11y-match nach Stripe-Erfolg). */
export async function setAppPremiumUntil(appId: string, premiumUntil: string, now: string): Promise<App | null> {
  const database = await getDb();
  const stmt = database.prepare('UPDATE apps SET premium_until = ?, updated_at = ? WHERE id = ?');
  stmt.bind([premiumUntil, now, appId]);
  stmt.step();
  stmt.free();
  saveDb();
  return getAppById(appId);
}

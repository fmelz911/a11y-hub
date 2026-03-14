/**
 * Profile store — sql.js (Rockstars).
 */
import initSqlJs, { type Database } from 'sql.js';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { runMigrations } from './schema.js';
import type {
  Profile,
  ExperienceLevel,
  TrustStatus,
  MonetizationTier,
  Project,
  Application,
  Product,
  ProductType,
  Order,
} from '../types.js';

const DEFAULT_PATH = 'data/a11y-match.sqlite';

let db: Database | null = null;

/** Nur für Tests: Singleton zurücksetzen (z. B. nach Temp-DB-Wechsel). */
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
      db = new SQL.Database(readFileSync(path));
    } else {
      db = new SQL.Database();
    }
    runMigrations(db);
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

function rowToProfile(r: Record<string, string | null>): Profile {
  return {
    id: r.id!,
    userId: r.user_id!,
    experienceLevel: r.experience_level! as ExperienceLevel,
    trustStatus: r.trust_status! as TrustStatus,
    monetizationTier: (r.monetization_tier ?? 'Free') as MonetizationTier,
    verificationDocumentPath: r.verification_document_path ?? null,
    verificationSubmittedAt: r.verification_submitted_at ?? null,
    reviewedAt: r.reviewed_at ?? null,
    reviewedBy: r.reviewed_by ?? null,
    createdAt: r.created_at!,
    updatedAt: r.updated_at!,
  };
}

export async function createProfile(
  id: string,
  userId: string,
  experienceLevel: ExperienceLevel,
  createdAt: string
): Promise<Profile> {
  const database = await getDb();
  const stmt = database.prepare(
    `INSERT INTO profiles (id, user_id, experience_level, trust_status, monetization_tier, created_at, updated_at)
     VALUES (?, ?, ?, 'Pending', 'Free', ?, ?)`
  );
  stmt.bind([id, userId, experienceLevel, createdAt, createdAt]);
  stmt.step();
  stmt.free();
  saveDb();
  return rowToProfile({
    id,
    user_id: userId,
    experience_level: experienceLevel,
    trust_status: 'Pending',
    monetization_tier: 'Free',
    verification_document_path: null,
    verification_submitted_at: null,
    reviewed_at: null,
    reviewed_by: null,
    created_at: createdAt,
    updated_at: createdAt,
  });
}

export async function getProfileByUserId(userId: string): Promise<Profile | null> {
  const database = await getDb();
  const stmt = database.prepare(
    'SELECT id, user_id, experience_level, trust_status, COALESCE(monetization_tier, \'Free\') AS monetization_tier, verification_document_path, verification_submitted_at, reviewed_at, reviewed_by, created_at, updated_at FROM profiles WHERE user_id = ?'
  );
  stmt.bind([userId]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as Record<string, string | null>;
  stmt.free();
  return rowToProfile(row);
}

export async function getProfileById(id: string): Promise<Profile | null> {
  const database = await getDb();
  const stmt = database.prepare(
    'SELECT id, user_id, experience_level, trust_status, COALESCE(monetization_tier, \'Free\') AS monetization_tier, verification_document_path, verification_submitted_at, reviewed_at, reviewed_by, created_at, updated_at FROM profiles WHERE id = ?'
  );
  stmt.bind([id]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as Record<string, string | null>;
  stmt.free();
  return rowToProfile(row);
}

export async function listProfiles(trustStatus?: TrustStatus): Promise<Profile[]> {
  const database = await getDb();
  const sql = trustStatus
    ? 'SELECT id, user_id, experience_level, trust_status, COALESCE(monetization_tier, \'Free\') AS monetization_tier, verification_document_path, verification_submitted_at, reviewed_at, reviewed_by, created_at, updated_at FROM profiles WHERE trust_status = ? ORDER BY updated_at DESC'
    : 'SELECT id, user_id, experience_level, trust_status, COALESCE(monetization_tier, \'Free\') AS monetization_tier, verification_document_path, verification_submitted_at, reviewed_at, reviewed_by, created_at, updated_at FROM profiles ORDER BY updated_at DESC';
  const stmt = database.prepare(sql);
  if (trustStatus) stmt.bind([trustStatus]);
  const out: Profile[] = [];
  while (stmt.step()) {
    out.push(rowToProfile(stmt.getAsObject() as Record<string, string | null>));
  }
  stmt.free();
  return out;
}

export async function setVerificationDocument(
  userId: string,
  path: string,
  submittedAt: string
): Promise<Profile | null> {
  const database = await getDb();
  const stmt = database.prepare(
    'UPDATE profiles SET verification_document_path = ?, verification_submitted_at = ?, updated_at = ? WHERE user_id = ?'
  );
  stmt.bind([path, submittedAt, submittedAt, userId]);
  stmt.step();
  stmt.free();
  saveDb();
  return getProfileByUserId(userId);
}

export async function insertTrustStatusAudit(
  profileId: string,
  fromStatus: string,
  toStatus: string,
  changedBy: string,
  changedAt: string
): Promise<void> {
  const database = await getDb();
  const id = crypto.randomUUID();
  const stmt = database.prepare(
    `INSERT INTO trust_status_audit (id, profile_id, from_status, to_status, changed_by, changed_at) VALUES (?, ?, ?, ?, ?, ?)`
  );
  stmt.bind([id, profileId, fromStatus, toStatus, changedBy, changedAt]);
  stmt.step();
  stmt.free();
  saveDb();
}

export async function setTrustStatus(
  profileId: string,
  trustStatus: TrustStatus,
  reviewedBy: string,
  reviewedAt: string
): Promise<Profile | null> {
  const database = await getDb();
  const stmt = database.prepare(
    `UPDATE profiles SET trust_status = ?, reviewed_at = ?, reviewed_by = ?, updated_at = ?,
     verification_document_path = CASE WHEN ? = 'Rejected' THEN NULL ELSE verification_document_path END,
     verification_submitted_at = CASE WHEN ? = 'Rejected' THEN NULL ELSE verification_submitted_at END
     WHERE id = ?`
  );
  stmt.bind([trustStatus, reviewedAt, reviewedBy, reviewedAt, trustStatus, trustStatus, profileId]);
  stmt.step();
  stmt.free();
  saveDb();
  return getProfileById(profileId);
}

export async function getVerificationDocumentPath(profileId: string): Promise<string | null> {
  const database = await getDb();
  const stmt = database.prepare('SELECT verification_document_path FROM profiles WHERE id = ?');
  stmt.bind([profileId]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as { verification_document_path: string | null };
  stmt.free();
  return row.verification_document_path;
}

export async function updateProfileTier(
  userId: string,
  tier: MonetizationTier
): Promise<Profile | null> {
  const database = await getDb();
  const stmt = database.prepare(
    'UPDATE profiles SET monetization_tier = ?, updated_at = ? WHERE user_id = ?'
  );
  const now = new Date().toISOString();
  stmt.bind([tier, now, userId]);
  stmt.step();
  stmt.free();
  saveDb();
  return getProfileByUserId(userId);
}

// --- Projects (AFO-201) ---
function rowToProject(r: Record<string, string | number | null>): Project {
  return {
    id: String(r.id),
    title: String(r.title),
    description: String(r.description),
    createdBy: String(r.created_by),
    status: r.status as Project['status'],
    budgetMin: r.budget_min != null ? Number(r.budget_min) : null,
    budgetMax: r.budget_max != null ? Number(r.budget_max) : null,
    deadline: r.deadline != null ? String(r.deadline) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export async function createProject(
  id: string,
  data: {
    title: string;
    description: string;
    createdBy: string;
    budgetMin?: number;
    budgetMax?: number;
    deadline?: string;
  },
  now: string
): Promise<Project> {
  const database = await getDb();
  const stmt = database.prepare(
    `INSERT INTO projects (id, title, description, created_by, status, budget_min, budget_max, deadline, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'open', ?, ?, ?, ?, ?)`
  );
  stmt.bind([
    id,
    data.title,
    data.description,
    data.createdBy,
    data.budgetMin ?? null,
    data.budgetMax ?? null,
    data.deadline ?? null,
    now,
    now,
  ]);
  stmt.step();
  stmt.free();
  saveDb();
  return rowToProject({
    id,
    title: data.title,
    description: data.description,
    created_by: data.createdBy,
    status: 'open',
    budget_min: data.budgetMin ?? null,
    budget_max: data.budgetMax ?? null,
    deadline: data.deadline ?? null,
    created_at: now,
    updated_at: now,
  });
}

export async function getProjectById(id: string): Promise<Project | null> {
  const database = await getDb();
  const stmt = database.prepare(
    'SELECT id, title, description, created_by, status, budget_min, budget_max, deadline, created_at, updated_at FROM projects WHERE id = ?'
  );
  stmt.bind([id]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as Record<string, string | number | null>;
  stmt.free();
  return rowToProject(row);
}

export async function setProjectStatus(
  projectId: string,
  status: Project['status'],
  now: string
): Promise<void> {
  const database = await getDb();
  const stmt = database.prepare('UPDATE projects SET status = ?, updated_at = ? WHERE id = ?');
  stmt.bind([status, now, projectId]);
  stmt.step();
  stmt.free();
  saveDb();
}

export async function listProjects(filters: {
  createdBy?: string;
  status?: 'open' | 'closed' | 'assigned';
}): Promise<Project[]> {
  const database = await getDb();
  const conditions: string[] = [];
  const params: string[] = [];
  if (filters.createdBy) {
    conditions.push('created_by = ?');
    params.push(filters.createdBy);
  }
  if (filters.status) {
    conditions.push('status = ?');
    params.push(filters.status);
  }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const stmt = database.prepare(
    `SELECT id, title, description, created_by, status, budget_min, budget_max, deadline, created_at, updated_at FROM projects ${where} ORDER BY updated_at DESC`
  );
  if (params.length) stmt.bind(params);
  const out: Project[] = [];
  while (stmt.step()) {
    out.push(rowToProject(stmt.getAsObject() as Record<string, string | number | null>));
  }
  stmt.free();
  return out;
}

// --- Applications (AFO-203, AFO-204, AFO-401) ---
function rowToApplication(r: Record<string, string | number | null>): Application {
  return {
    id: String(r.id),
    projectId: String(r.project_id),
    applicantUserId: String(r.applicant_user_id),
    status: r.status as Application['status'],
    message: r.message != null ? String(r.message) : null,
    brokerFeeAmount: r.broker_fee_amount != null ? Number(r.broker_fee_amount) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export async function createApplication(
  id: string,
  projectId: string,
  applicantUserId: string,
  message: string | null,
  now: string
): Promise<Application> {
  const database = await getDb();
  const stmt = database.prepare(
    `INSERT INTO applications (id, project_id, applicant_user_id, status, message, created_at, updated_at)
     VALUES (?, ?, ?, 'pending', ?, ?, ?)`
  );
  stmt.bind([id, projectId, applicantUserId, message, now, now]);
  stmt.step();
  stmt.free();
  saveDb();
  return rowToApplication({
    id,
    project_id: projectId,
    applicant_user_id: applicantUserId,
    status: 'pending',
    message,
    broker_fee_amount: null,
    created_at: now,
    updated_at: now,
  });
}

export async function getApplicationById(id: string): Promise<Application | null> {
  const database = await getDb();
  const stmt = database.prepare(
    'SELECT id, project_id, applicant_user_id, status, message, broker_fee_amount, created_at, updated_at FROM applications WHERE id = ?'
  );
  stmt.bind([id]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as Record<string, string | number | null>;
  stmt.free();
  return rowToApplication(row);
}

export async function getApplicationsByProjectId(projectId: string): Promise<Application[]> {
  const database = await getDb();
  const stmt = database.prepare(
    'SELECT id, project_id, applicant_user_id, status, message, broker_fee_amount, created_at, updated_at FROM applications WHERE project_id = ? ORDER BY created_at DESC'
  );
  stmt.bind([projectId]);
  const out: Application[] = [];
  while (stmt.step()) {
    out.push(rowToApplication(stmt.getAsObject() as Record<string, string | number | null>));
  }
  stmt.free();
  return out;
}

export async function countApplicationsThisMonthForUser(userId: string): Promise<number> {
  const database = await getDb();
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();
  const stmt = database.prepare(
    'SELECT COUNT(*) AS c FROM applications WHERE applicant_user_id = ? AND created_at >= ? AND created_at <= ?'
  );
  stmt.bind([userId, startOfMonth, endOfMonth]);
  stmt.step();
  const row = stmt.getAsObject() as { c: number };
  stmt.free();
  return Number(row.c) || 0;
}

export async function updateApplicationStatus(
  applicationId: string,
  status: 'accepted' | 'rejected',
  brokerFeeAmount: number | null,
  now: string
): Promise<Application | null> {
  const database = await getDb();
  const stmt = database.prepare(
    'UPDATE applications SET status = ?, broker_fee_amount = ?, updated_at = ? WHERE id = ?'
  );
  stmt.bind([status, brokerFeeAmount ?? null, now, applicationId]);
  stmt.step();
  stmt.free();
  saveDb();
  return getApplicationById(applicationId);
}

export async function hasApplication(projectId: string, applicantUserId: string): Promise<boolean> {
  const database = await getDb();
  const stmt = database.prepare(
    'SELECT 1 FROM applications WHERE project_id = ? AND applicant_user_id = ?'
  );
  stmt.bind([projectId, applicantUserId]);
  const has = stmt.step();
  stmt.free();
  return has;
}

// --- Marktplatz: Products (AFO-701, AFO-810) ---
function rowToProduct(r: Record<string, string | number | null>): Product {
  return {
    id: String(r.id),
    title: String(r.title),
    description: String(r.description),
    productType: r.product_type as ProductType,
    priceCents: Number(r.price_cents),
    createdBy: String(r.created_by),
    status: r.status as Product['status'],
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export async function createProduct(
  id: string,
  data: {
    title: string;
    description: string;
    productType: ProductType;
    priceCents: number;
    createdBy: string;
  },
  now: string
): Promise<Product> {
  const database = await getDb();
  const stmt = database.prepare(
    `INSERT INTO products (id, title, description, product_type, price_cents, created_by, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'draft', ?, ?)`
  );
  stmt.bind([
    id,
    data.title,
    data.description,
    data.productType,
    data.priceCents,
    data.createdBy,
    now,
    now,
  ]);
  stmt.step();
  stmt.free();
  saveDb();
  return rowToProduct({
    id,
    title: data.title,
    description: data.description,
    product_type: data.productType,
    price_cents: data.priceCents,
    created_by: data.createdBy,
    status: 'draft',
    created_at: now,
    updated_at: now,
  });
}

export async function getProductById(id: string): Promise<Product | null> {
  const database = await getDb();
  const stmt = database.prepare(
    'SELECT id, title, description, product_type, price_cents, created_by, status, created_at, updated_at FROM products WHERE id = ?'
  );
  stmt.bind([id]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as Record<string, string | number | null>;
  stmt.free();
  return rowToProduct(row);
}

export async function listProducts(filters: {
  createdBy?: string;
  publishedOnly?: boolean;
}): Promise<Product[]> {
  const database = await getDb();
  const conditions: string[] = [];
  const params: string[] = [];
  if (filters.createdBy) {
    conditions.push('created_by = ?');
    params.push(filters.createdBy);
  }
  if (filters.publishedOnly) {
    conditions.push('status = ?');
    params.push('published');
  }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const stmt = database.prepare(
    `SELECT id, title, description, product_type, price_cents, created_by, status, created_at, updated_at FROM products ${where} ORDER BY updated_at DESC`
  );
  if (params.length) stmt.bind(params);
  const out: Product[] = [];
  while (stmt.step()) {
    out.push(rowToProduct(stmt.getAsObject() as Record<string, string | number | null>));
  }
  stmt.free();
  return out;
}

export async function publishProduct(id: string, now: string): Promise<Product | null> {
  const database = await getDb();
  const stmt = database.prepare('UPDATE products SET status = ?, updated_at = ? WHERE id = ?');
  stmt.bind(['published', now, id]);
  stmt.step();
  stmt.free();
  saveDb();
  return getProductById(id);
}

/** AFO-904: Globales Produkt für Premium-App-Platzierung (Migration seedet es). */
export async function getAppSponsoringProduct(): Promise<Product | null> {
  return getProductById('app-sponsoring-premium');
}

export async function updateProduct(
  id: string,
  data: { title?: string; description?: string; priceCents?: number },
  now: string
): Promise<Product | null> {
  const current = await getProductById(id);
  if (!current || current.status !== 'draft') return null;
  const title = data.title !== undefined ? data.title : current.title;
  const description = data.description !== undefined ? data.description : current.description;
  const priceCents = data.priceCents !== undefined ? data.priceCents : current.priceCents;
  const database = await getDb();
  const stmt = database.prepare(
    'UPDATE products SET title = ?, description = ?, price_cents = ?, updated_at = ? WHERE id = ?'
  );
  stmt.bind([title, description, priceCents, now, id]);
  stmt.step();
  stmt.free();
  saveDb();
  return getProductById(id);
}

// --- Orders (AFO-704 Split, AFO-904 appId) ---
function rowToOrder(r: Record<string, string | number | null>): Order {
  return {
    id: String(r.id),
    productId: String(r.product_id),
    buyerUserId: String(r.buyer_user_id),
    amountCents: Number(r.amount_cents),
    platformFeeCents: Number(r.platform_fee_cents),
    sellerAmountCents: Number(r.seller_amount_cents),
    sellerUserId: String(r.seller_user_id),
    status: r.status as Order['status'],
    stripePaymentIntentId: r.stripe_payment_intent_id != null ? String(r.stripe_payment_intent_id) : null,
    appId: r.app_id != null ? String(r.app_id) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

const PLATFORM_FEE_PERCENT = 15; // AFO-704: z. B. 15 % Plattform, 85 % Experte

export async function createOrder(
  id: string,
  productId: string,
  buyerUserId: string,
  product: Product,
  now: string,
  stripePaymentIntentId: string | null = null,
  appId: string | null = null
): Promise<Order> {
  const platformFeeCents = Math.floor((product.priceCents * PLATFORM_FEE_PERCENT) / 100);
  const sellerAmountCents = product.priceCents - platformFeeCents;
  const database = await getDb();
  const stmt = database.prepare(
    `INSERT INTO orders (id, product_id, buyer_user_id, amount_cents, platform_fee_cents, seller_amount_cents, seller_user_id, status, stripe_payment_intent_id, app_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?)`
  );
  stmt.bind([
    id,
    productId,
    buyerUserId,
    product.priceCents,
    platformFeeCents,
    sellerAmountCents,
    product.createdBy,
    stripePaymentIntentId,
    appId,
    now,
    now,
  ]);
  stmt.step();
  stmt.free();
  saveDb();
  return rowToOrder({
    id,
    product_id: productId,
    buyer_user_id: buyerUserId,
    amount_cents: product.priceCents,
    platform_fee_cents: platformFeeCents,
    seller_amount_cents: sellerAmountCents,
    seller_user_id: product.createdBy,
    status: 'pending',
    stripe_payment_intent_id: stripePaymentIntentId,
    app_id: appId,
    created_at: now,
    updated_at: now,
  });
}

export async function getOrderById(id: string): Promise<Order | null> {
  const database = await getDb();
  const stmt = database.prepare(
    'SELECT id, product_id, buyer_user_id, amount_cents, platform_fee_cents, seller_amount_cents, seller_user_id, status, stripe_payment_intent_id, app_id, created_at, updated_at FROM orders WHERE id = ?'
  );
  stmt.bind([id]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject() as Record<string, string | number | null>;
  stmt.free();
  return rowToOrder(row);
}

export async function listOrdersForUser(userId: string): Promise<Order[]> {
  const database = await getDb();
  const stmt = database.prepare(
    'SELECT id, product_id, buyer_user_id, amount_cents, platform_fee_cents, seller_amount_cents, seller_user_id, status, stripe_payment_intent_id, app_id, created_at, updated_at FROM orders WHERE buyer_user_id = ? OR seller_user_id = ? ORDER BY created_at DESC'
  );
  stmt.bind([userId, userId]);
  const out: Order[] = [];
  while (stmt.step()) {
    out.push(rowToOrder(stmt.getAsObject() as Record<string, string | number | null>));
  }
  stmt.free();
  return out;
}

export async function updateOrderStripePaymentIntent(
  orderId: string,
  stripePaymentIntentId: string,
  now: string
): Promise<Order | null> {
  const database = await getDb();
  const stmt = database.prepare(
    'UPDATE orders SET stripe_payment_intent_id = ?, updated_at = ? WHERE id = ?'
  );
  stmt.bind([stripePaymentIntentId, now, orderId]);
  stmt.step();
  stmt.free();
  saveDb();
  return getOrderById(orderId);
}

export async function completeOrder(orderId: string, now: string): Promise<Order | null> {
  const database = await getDb();
  const stmt = database.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?');
  stmt.bind(['completed', now, orderId]);
  stmt.step();
  stmt.free();
  saveDb();
  return getOrderById(orderId);
}

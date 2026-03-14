/**
 * API-Client: Identity (Login) + A11y Match (Trust Center, Projektbörse, Marktplatz).
 * Basis-URL für Match: /api (Proxy → 3003), Identity: /auth-api (Proxy → 3001).
 */

const MATCH_BASE = '';
const AUTH_BASE = '/auth-api';

function getToken(): string | null {
  return sessionStorage.getItem('a11y_match_token');
}

export async function login(email: string, password: string): Promise<{ token: string }> {
  const res = await fetch(`${AUTH_BASE}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message || 'Login fehlgeschlagen');
  }
  const data = (await res.json()) as { token: string };
  sessionStorage.setItem('a11y_match_token', data.token);
  return data;
}

export function logout(): void {
  sessionStorage.removeItem('a11y_match_token');
}

export function isLoggedIn(): boolean {
  return !!getToken();
}

/** Identity: aktueller Nutzer (GET /api/v1/me) — „Eingeloggt als …“ */
export interface Me {
  id: string;
  email: string;
  accountType: string;
  displayName?: string;
}

export async function getMe(): Promise<Me> {
  const token = getToken();
  if (!token) throw new Error('Nicht angemeldet');
  const res = await fetch(`${AUTH_BASE}/api/v1/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function matchFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const headers = new Headers(options.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(`${MATCH_BASE}${path}`, { ...options, headers });
}

// --- Trust Center ---
export async function getProfileMe(): Promise<Profile> {
  const res = await matchFetch('/api/v1/profiles/me');
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getCanMonetize(): Promise<{ canMonetize: boolean; trustStatus: string }> {
  const res = await matchFetch('/api/v1/profiles/me/can-monetize');
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

/** Bewerbungen diesen Monat (Projektbörse: „X von Y Bewerbungen“). */
export async function getApplicationStats(): Promise<{ used: number; limit: number }> {
  const res = await matchFetch('/api/v1/profiles/me/application-stats');
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createProfile(body: { experienceLevel: string }): Promise<Profile> {
  const res = await matchFetch('/api/v1/profiles', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

/** Verifizierungsdokument hochladen (multipart). */
export async function uploadVerification(file: File): Promise<Profile> {
  const token = getToken();
  if (!token) throw new Error('Nicht angemeldet');
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${MATCH_BASE}/api/v1/profiles/me/verification`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export interface Profile {
  id: string;
  userId: string;
  experienceLevel: string;
  trustStatus: string;
  monetizationTier?: string;
}

// --- Projektbörse ---
export async function getProjects(params?: { status?: string }): Promise<{ projects: Project[] }> {
  const q = params?.status ? `?status=${params.status}` : '';
  const res = await matchFetch(`/api/v1/projects${q}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createProject(body: {
  title: string;
  description: string;
  budgetMin?: number;
  budgetMax?: number;
}): Promise<Project> {
  const res = await matchFetch('/api/v1/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function applyToProject(projectId: string, message?: string): Promise<unknown> {
  const res = await matchFetch(`/api/v1/projects/${projectId}/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: message || '' }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export interface Project {
  id: string;
  title: string;
  description: string;
  createdBy: string;
  status: string;
  budgetMin?: number;
  budgetMax?: number;
}

// --- Marktplatz ---
export async function getProducts(): Promise<{ products: Product[]; total: number }> {
  const res = await matchFetch('/api/v1/products');
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getMyProducts(): Promise<{ products: Product[] }> {
  const res = await matchFetch('/api/v1/products/me');
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function purchaseProduct(productId: string): Promise<{ order: Order; clientSecret?: string }> {
  const res = await matchFetch(`/api/v1/products/${productId}/purchase`, { method: 'POST' });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getOrder(orderId: string): Promise<Order> {
  const res = await matchFetch(`/api/v1/orders/${orderId}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getMyOrders(): Promise<{ orders: Order[] }> {
  const res = await matchFetch('/api/v1/orders/me');
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

/** AFO-904: Premium-Platzierung für App buchen (Tech-Vendor, Stripe). */
export async function purchaseAppSponsoring(appId: string): Promise<{
  order: Order & { appId?: string };
  clientSecret?: string;
  message?: string;
}> {
  const res = await matchFetch('/api/v1/app-sponsoring/purchase', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ appId }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export interface Product {
  id: string;
  title: string;
  description: string;
  productType: string;
  priceCents: number;
  status: string;
  createdBy: string;
}

export interface Order {
  id: string;
  productId: string;
  buyerUserId: string;
  amountCents: number;
  status: string;
}

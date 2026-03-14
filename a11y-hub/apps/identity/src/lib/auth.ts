/**
 * Password hashing (scrypt) and JWT — no plaintext passwords, secure tokens.
 * Team Badfellas.
 */
import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import * as jose from 'jose';
import type { AccountType } from '../types.js';

const scryptAsync = promisify(scrypt);
const SALT_LEN = 16;
const KEY_LEN = 64;
const JWT_ISSUER = 'a11y-hub-identity';
const JWT_AUDIENCE = 'a11y-hub';
const DEFAULT_EXP = '7d';

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LEN).toString('hex');
  const key = (await scryptAsync(password, salt, KEY_LEN)) as Buffer;
  return `${salt}:${key.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hashHex] = stored.split(':');
  if (!salt || !hashHex) return false;
  const key = (await scryptAsync(password, salt, KEY_LEN)) as Buffer;
  const hash = Buffer.from(hashHex, 'hex');
  return key.length === hash.length && timingSafeEqual(key, hash);
}

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be set and at least 32 characters (e.g. openssl rand -hex 32)');
  }
  return new TextEncoder().encode(secret);
}

export interface TokenPayload {
  sub: string;   // userId
  email: string;
  accountType: AccountType;
  iat?: number;
  exp?: number;
}

export async function createToken(payload: TokenPayload): Promise<string> {
  const secret = getSecret();
  return await new jose.SignJWT({
    email: payload.email,
    accountType: payload.accountType,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_EXPIRATION || DEFAULT_EXP)
    .sign(secret);
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const secret = getSecret();
    const { payload } = await jose.jwtVerify(token, secret, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    const sub = payload.sub;
    if (!sub || typeof sub !== 'string') return null;
    return {
      sub,
      email: (payload.email as string) ?? '',
      accountType: (payload.accountType as AccountType) ?? 'Endnutzer',
    };
  } catch {
    return null;
  }
}

export function getBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7).trim() || null;
}

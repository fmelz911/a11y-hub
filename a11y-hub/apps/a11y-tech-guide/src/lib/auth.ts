/**
 * JWT verifizieren (Token von Identity).
 */
import * as jose from 'jose';

const ISSUER = 'a11y-hub-identity';
const AUDIENCE = 'a11y-hub';

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || process.env.IDENTITY_JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET or IDENTITY_JWT_SECRET must be set (min 32 chars)');
  }
  return new TextEncoder().encode(secret);
}

export interface JwtPayload {
  sub: string;
  email: string;
  accountType: string;
}

export async function verifyToken(token: string): Promise<JwtPayload | null> {
  try {
    const { payload } = await jose.jwtVerify(token, getSecret(), {
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    const sub = payload.sub;
    if (!sub || typeof sub !== 'string') return null;
    return {
      sub,
      email: (payload.email as string) ?? '',
      accountType: (payload.accountType as string) ?? '',
    };
  } catch {
    return null;
  }
}

export function getBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7).trim() || null;
}

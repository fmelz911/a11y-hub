/**
 * NFR-012: Verifizierungsdokumente verschlüsselt at Rest (AES-256-GCM).
 * Wenn VERIFICATION_ENCRYPTION_KEY (32 Bytes Hex) gesetzt ist, werden Dateien verschlüsselt gespeichert.
 */
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

const ALG = 'aes-256-gcm';
const IV_LEN = 12;
const KEY_LEN = 32;

function getKey(): Buffer | null {
  const raw = process.env.VERIFICATION_ENCRYPTION_KEY;
  if (!raw || raw.length !== 64) return null;
  try {
    return Buffer.from(raw, 'hex');
  } catch {
    return null;
  }
}

export function encryptBuffer(buf: Buffer): Buffer {
  const key = getKey();
  if (!key) return buf;
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv(ALG, key, iv);
  const enc = Buffer.concat([cipher.update(buf), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([iv, authTag, enc]);
}

export function decryptBuffer(buf: Buffer): Buffer {
  const key = getKey();
  if (!key || buf.length <= IV_LEN + 16) return buf;
  try {
    const iv = buf.subarray(0, IV_LEN);
    const authTag = buf.subarray(IV_LEN, IV_LEN + 16);
    const enc = buf.subarray(IV_LEN + 16);
    const decipher = createDecipheriv(ALG, key, iv);
    decipher.setAuthTag(authTag);
    return Buffer.concat([decipher.update(enc), decipher.final()]);
  } catch {
    return buf;
  }
}

export function isEncryptionEnabled(): boolean {
  return getKey() !== null;
}

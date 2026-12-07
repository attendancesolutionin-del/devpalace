import crypto from 'node:crypto';
import fs from 'node:fs';
import { z } from 'zod';
import { readJson, resolveSafeDataPath, writeJsonAtomic } from './jsonStore';

const AdminCredentialsSchema = z.object({
  schemaVersion: z.literal(1),
  salt: z.string().min(16),
  passwordHash: z.string().min(32),
  updatedAt: z.string(),
});

const SessionRecordSchema = z.object({
  tokenHash: z.string().min(32),
  actor: z.string(),
  createdAt: z.number(),
  lastActiveAt: z.number(),
  expiresAt: z.number(),
});

const SessionStoreSchema = z.object({
  sessions: z.array(SessionRecordSchema),
});

const SESSION_ABSOLUTE_MS = 8 * 60 * 60 * 1000;
const SESSION_IDLE_MS = 2 * 60 * 60 * 1000;

function hashPassword(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

type SessionSecretGlobal = typeof globalThis & { __dpSessionSecret?: string };

/**
 * Signing key for admin session tokens. Configured via SESSION_SECRET; when it
 * is missing we generate a random secret per process instead of falling back
 * to a value that ships in the repository. Sessions then end on restart, which
 * matches the behaviour documented in .env.example.
 */
function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured) return configured;

  const globalStore = globalThis as SessionSecretGlobal;
  if (!globalStore.__dpSessionSecret) {
    globalStore.__dpSessionSecret = crypto.randomBytes(32).toString('hex');
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '[auth] SESSION_SECRET is not set. Using a per-process signing secret; admin sessions will be invalidated on restart.',
      );
    }
  }
  return globalStore.__dpSessionSecret;
}

function hashToken(rawToken: string): string {
  return crypto.createHmac('sha256', getSessionSecret()).update(rawToken).digest('hex');
}

function safeCompareHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getEnvPasscode(): string | null {
  const val = process.env.ADMIN_PASSCODE?.trim();
  return val && val.length > 0 ? val : null;
}

export async function isSetupRequired(): Promise<boolean> {
  if (getEnvPasscode()) return false;
  const credPath = resolveSafeDataPath('admin/credentials.json');
  return !fs.existsSync(credPath);
}

export async function claimInitialOwnerPasscode(passcode: string): Promise<void> {
  if (getEnvPasscode()) {
    throw new Error('Admin passcode is managed via server environment configuration');
  }
  const credPath = resolveSafeDataPath('admin/credentials.json');
  if (fs.existsSync(credPath)) {
    throw new Error('Owner credentials have already been claimed');
  }
  if (passcode.length < 8) {
    throw new Error('Passcode must be at least 8 characters');
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(passcode, salt);
  await writeJsonAtomic(AdminCredentialsSchema, 'admin/credentials.json', {
    schemaVersion: 1,
    salt,
    passwordHash,
    updatedAt: new Date().toISOString(),
  });
}

export async function verifyOwnerPasscode(passcode: string): Promise<boolean> {
  const envPass = getEnvPasscode();
  if (envPass) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envPass);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const credPath = resolveSafeDataPath('admin/credentials.json');
  if (!fs.existsSync(credPath)) return false;
  const creds = await readJson(AdminCredentialsSchema, 'admin/credentials.json');
  const candidateHash = hashPassword(passcode, creds.salt);
  return safeCompareHex(candidateHash, creds.passwordHash);
}

export async function rotateOwnerPasscode(currentPasscode: string, newPasscode: string): Promise<void> {
  if (getEnvPasscode()) {
    throw new Error('Passcode is controlled by ADMIN_PASSCODE environment variable');
  }
  const valid = await verifyOwnerPasscode(currentPasscode);
  if (!valid) throw new Error('Current passcode is incorrect');
  if (newPasscode.length < 8) throw new Error('New passcode must be at least 8 characters');

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(newPasscode, salt);
  await writeJsonAtomic(AdminCredentialsSchema, 'admin/credentials.json', {
    schemaVersion: 1,
    salt,
    passwordHash,
    updatedAt: new Date().toISOString(),
  });
  // Revoke all active sessions on password rotation
  await writeJsonAtomic(SessionStoreSchema, 'admin/sessions.json', { sessions: [] });
}

export async function createAdminSession(actor = 'owner'): Promise<{ token: string; expiresAt: number }> {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const now = Date.now();
  const expiresAt = now + SESSION_ABSOLUTE_MS;

  const sessPath = resolveSafeDataPath('admin/sessions.json');
  let sessions: z.infer<typeof SessionRecordSchema>[] = [];
  if (fs.existsSync(sessPath)) {
    const store = await readJson(SessionStoreSchema, 'admin/sessions.json').catch(() => ({
      sessions: [],
    }));
    sessions = store.sessions.filter((s) => s.expiresAt > now && now - s.lastActiveAt < SESSION_IDLE_MS);
  }
  sessions.push({ tokenHash, actor, createdAt: now, lastActiveAt: now, expiresAt });
  await writeJsonAtomic(SessionStoreSchema, 'admin/sessions.json', { sessions });
  return { token: rawToken, expiresAt };
}

export async function validateAdminSession(rawToken: string | undefined): Promise<{ actor: string } | null> {
  if (!rawToken || rawToken.length < 20) return null;
  const sessPath = resolveSafeDataPath('admin/sessions.json');
  if (!fs.existsSync(sessPath)) return null;
  const tokenHash = hashToken(rawToken);
  const now = Date.now();
  const store = await readJson(SessionStoreSchema, 'admin/sessions.json').catch(() => ({
    sessions: [],
  }));
  const matched = store.sessions.find(
    (s) => s.tokenHash === tokenHash && s.expiresAt > now && now - s.lastActiveAt < SESSION_IDLE_MS,
  );
  if (!matched) return null;

  // Slide idle window gently without churning file on every sub-second call
  if (now - matched.lastActiveAt > 60_000) {
    const updated = store.sessions
      .filter((s) => s.expiresAt > now && now - s.lastActiveAt < SESSION_IDLE_MS)
      .map((s) => (s.tokenHash === tokenHash ? { ...s, lastActiveAt: now } : s));
    await writeJsonAtomic(SessionStoreSchema, 'admin/sessions.json', { sessions: updated }).catch(
      () => undefined,
    );
  }

  return { actor: matched.actor };
}

export async function revokeAdminSession(rawToken: string | undefined): Promise<void> {
  if (!rawToken) return;
  const sessPath = resolveSafeDataPath('admin/sessions.json');
  if (!fs.existsSync(sessPath)) return;
  const tokenHash = hashToken(rawToken);
  const store = await readJson(SessionStoreSchema, 'admin/sessions.json').catch(() => ({
    sessions: [],
  }));
  const next = store.sessions.filter((s) => s.tokenHash !== tokenHash);
  await writeJsonAtomic(SessionStoreSchema, 'admin/sessions.json', { sessions: next });
}

// Simple in-memory sliding window rate limiter
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (rateBuckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (hits.length >= maxRequests) {
    rateBuckets.set(key, hits);
    return false;
  }
  hits.push(now);
  rateBuckets.set(key, hits);
  return true;
}

export function sanitizeCsvCell(value: string): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

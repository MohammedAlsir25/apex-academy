import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { NextRequest, NextResponse } from 'next/server';
import { validatePasswordStrength } from '@/lib/security';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const FALLBACK_SESSION_COOKIE = 'apex_fallback_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const USERS_STORE_FILE = path.join(os.tmpdir(), 'apex_academy_fallback_users_v1.json');

export interface FallbackUserPublic {
  userId: string;
  email: string;
  name: string;
  createdAt: string;
}

interface StoredFallbackUser extends FallbackUserPublic {
  passwordHash: string; // "<saltHex>:<scryptHex>"
}

interface FallbackSessionPayload extends FallbackUserPublic {
  exp: number;
}

declare global {
  var __apexFallbackSessionKey: Buffer | undefined;
  var __apexFallbackUsersLoaded: boolean | undefined;
  var __apexFallbackUsers: Map<string, StoredFallbackUser> | undefined;
}

function getSigningKey(): Buffer {
  const configured =
    process.env.FALLBACK_SESSION_SECRET?.trim() ||
    process.env.ZIINA_WEBHOOK_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (configured && configured.length >= 16) {
    return createHmac('sha256', 'apex-fallback-session-key')
      .update(configured)
      .digest();
  }
  if (!globalThis.__apexFallbackSessionKey) {
    globalThis.__apexFallbackSessionKey = randomBytes(32);
  }
  return globalThis.__apexFallbackSessionKey;
}

function getUserStore(): Map<string, StoredFallbackUser> {
  if (!globalThis.__apexFallbackUsers) {
    globalThis.__apexFallbackUsers = new Map<string, StoredFallbackUser>();
  }
  if (!globalThis.__apexFallbackUsersLoaded) {
    globalThis.__apexFallbackUsersLoaded = true;
    try {
      if (fs.existsSync(USERS_STORE_FILE)) {
        const raw = fs.readFileSync(USERS_STORE_FILE, 'utf8');
        const parsed = JSON.parse(raw) as Record<string, StoredFallbackUser>;
        for (const [email, user] of Object.entries(parsed)) {
          if (user && typeof user.userId === 'string' && typeof user.passwordHash === 'string') {
            globalThis.__apexFallbackUsers.set(email, user);
          }
        }
      }
    } catch {
      // Ignore corrupt or unavailable temp store safely
    }
  }
  return globalThis.__apexFallbackUsers;
}

function persistUserStore(store: Map<string, StoredFallbackUser>): void {
  try {
    const obj: Record<string, StoredFallbackUser> = {};
    for (const [email, user] of store.entries()) {
      obj[email] = user;
    }
    fs.writeFileSync(USERS_STORE_FILE, JSON.stringify(obj), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch {
    // Non-fatal in ephemeral containers
  }
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const expected = Buffer.from(hexHash, 'hex');
    const actual = scryptSync(password, salt, 64);
    if (expected.length !== actual.length) return false;
    return timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function toPublicUser(user: StoredFallbackUser): FallbackUserPublic {
  return {
    userId: user.userId,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

export function registerFallbackUser(params: {
  name: string;
  email: string;
  password: string;
}):
  | { ok: true; user: FallbackUserPublic }
  | { ok: false; status: number; error: string } {
  const cleanName = params.name.trim().slice(0, 120);
  const cleanEmail = params.email.trim().toLowerCase();

  if (cleanName.length < 2) {
    return {
      ok: false,
      status: 400,
      error: 'Enter your full name as you want it printed on verified certificates.',
    };
  }
  if (!isValidEmail(cleanEmail)) {
    return { ok: false, status: 400, error: 'Enter a valid email address.' };
  }
  if (!validatePasswordStrength(params.password).isAcceptable) {
    return {
      ok: false,
      status: 400,
      error: 'Choose a stronger password (8+ characters with mixed letters and numbers).',
    };
  }

  const store = getUserStore();
  if (store.has(cleanEmail)) {
    return {
      ok: false,
      status: 409,
      error: 'An account with this email already exists. Try signing in instead.',
    };
  }

  const slug = cleanEmail.replace(/[^a-z0-9]/g, '_').slice(0, 28) || 'learner';
  const user: StoredFallbackUser = {
    userId: `preview_${slug}_${randomBytes(4).toString('hex')}`,
    email: cleanEmail,
    name: cleanName,
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(params.password),
  };

  store.set(cleanEmail, user);
  persistUserStore(store);
  return { ok: true, user: toPublicUser(user) };
}

export function authenticateFallbackUser(params: {
  email: string;
  password: string;
}):
  | { ok: true; user: FallbackUserPublic }
  | { ok: false; status: number; error: string } {
  const cleanEmail = params.email.trim().toLowerCase();
  if (!cleanEmail || !params.password) {
    return { ok: false, status: 400, error: 'Enter both your email address and password.' };
  }

  const store = getUserStore();
  const existing = store.get(cleanEmail);
  if (!existing || !verifyPassword(params.password, existing.passwordHash)) {
    return {
      ok: false,
      status: 401,
      error: 'Incorrect email or password. Double-check your credentials or create an account.',
    };
  }

  return { ok: true, user: toPublicUser(existing) };
}

export function signFallbackSessionToken(user: FallbackUserPublic): string {
  const payload: FallbackSessionPayload = {
    userId: user.userId,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = createHmac('sha256', getSigningKey()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyFallbackSessionToken(token: string | undefined | null): FallbackUserPublic | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  try {
    const expectedSig = createHmac('sha256', getSigningKey())
      .update(encoded)
      .digest('base64url');
    const a = Buffer.from(providedSig, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as Partial<FallbackSessionPayload>;

    if (
      typeof parsed.userId !== 'string' ||
      !/^preview_[a-zA-Z0-9_-]{3,80}$/.test(parsed.userId) ||
      typeof parsed.email !== 'string' ||
      typeof parsed.name !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return {
      userId: parsed.userId,
      email: parsed.email,
      name: parsed.name,
      createdAt:
        typeof parsed.createdAt === 'string'
          ? parsed.createdAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function getFallbackSessionFromRequest(
  request: NextRequest
): FallbackUserPublic | null {
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const bearerUser = verifyFallbackSessionToken(authHeader.slice(7).trim());
    if (bearerUser) return bearerUser;
  }
  const cookieToken = request.cookies.get(FALLBACK_SESSION_COOKIE)?.value;
  return verifyFallbackSessionToken(cookieToken);
}

function isHttpsRequest(request: NextRequest): boolean {
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  if (forwardedProto) return forwardedProto === 'https';
  return request.nextUrl.protocol === 'https:';
}

export function setFallbackSessionCookie(
  response: NextResponse,
  request: NextRequest,
  user: FallbackUserPublic
): void {
  const token = signFallbackSessionToken(user);
  const secure = isHttpsRequest(request);
  const parts = [
    `${FALLBACK_SESSION_COOKIE}=${token}`,
    'Path=/',
    `Max-Age=${SESSION_TTL_SECONDS}`,
    'HttpOnly',
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (secure) {
    parts.push('Secure', 'Partitioned');
  }
  response.headers.append('Set-Cookie', parts.join('; '));
}

export function clearFallbackSessionCookie(
  response: NextResponse,
  request: NextRequest
): void {
  const secure = isHttpsRequest(request);
  const parts = [
    `${FALLBACK_SESSION_COOKIE}=`,
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (secure) {
    parts.push('Secure', 'Partitioned');
  }
  response.headers.append('Set-Cookie', parts.join('; '));
}

export function sanitizePreviewUserId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (/^preview_[a-zA-Z0-9_-]{3,80}$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

/**
 * Resolves the authenticated actor for billing & learner actions:
 * 1) Verified HMAC-signed fallback account session cookie/Bearer token
 * 2) Live Supabase session when reachable
 * 3) Unconfigured local preview ID when Supabase env vars are absent
 */
export async function resolveBillingActor(
  request: NextRequest,
  previewUserIdHint?: unknown
): Promise<{ userId: string; mode: 'supabase' | 'fallback' | 'preview' } | null> {
  const fallbackUser = getFallbackSessionFromRequest(request);
  if (fallbackUser) {
    return { userId: fallbackUser.userId, mode: 'fallback' };
  }

  const supabase = await createServerSupabaseClient();
  if (supabase) {
    try {
      const { data: userData, error: userErr } = await supabase.auth.getUser();
      if (!userErr && userData?.user) {
        return { userId: userData.user.id, mode: 'supabase' };
      }
    } catch {
      // Fall through cleanly when Supabase is unreachable
    }
  }

  if (!supabase) {
    const legacyPreviewId = sanitizePreviewUserId(previewUserIdHint);
    if (legacyPreviewId) {
      return { userId: legacyPreviewId, mode: 'preview' };
    }
  }

  return null;
}

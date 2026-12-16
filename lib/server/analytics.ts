import { createHash } from 'node:crypto';
import { COURSE_CATALOG } from '@/lib/catalog-index';
import { isPlanSkuId } from '@/lib/pricing';
import { createServiceRoleSupabaseClient } from '@/lib/supabase/server';
import {
  CLIENT_FUNNEL_EVENTS,
  FUNNEL_EVENTS,
  type ClientFunnelEventName,
  type FunnelEventName,
} from '@/lib/analytics';

/**
 * Server side of first-party funnel analytics (docs/funnel-analytics.md).
 *
 * Rows go to public.funnel_events via the service-role client (RLS on,
 * no browser policies). If Supabase env is missing or migration 0004
 * has not been applied yet, recording silently no-ops — the site and
 * billing flows must never fail because of analytics.
 *
 * No PII: no email, name, IP or user-agent is stored. Server-recorded
 * events carry a one-way hash of the internal id (user/order) only as
 * a dedupe key, never the id itself.
 */

export interface FunnelEventRecord {
  event: FunnelEventName;
  sessionId?: string | null;
  route?: string | null;
  courseId?: string | null;
  plan?: string | null;
  currency?: string | null;
  /** Unique when set; duplicate inserts are ignored by the DB. */
  dedupeKey?: string | null;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COURSE_IDS = new Set(COURSE_CATALOG.map((c) => c.id));

/** Key routes whose visits count in the baseline funnel. */
const KEY_ROUTE_PATTERNS: RegExp[] = [
  /^\/$/,
  /^\/courses$/,
  /^\/courses\/[a-z0-9-]+$/,
  /^\/courses\/[a-z0-9-]+\/lesson\/1$/,
  /^\/pricing$/,
  /^\/verify$/,
  /^\/20-answers$/,
  /^\/signup$/,
  /^\/signin$/,
];

export function isKeyRoute(route: string): boolean {
  return KEY_ROUTE_PATTERNS.some((re) => re.test(route));
}

/** Strip query/hash and anything that is not a plain site path. */
export function sanitizeRoute(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const path = value.split(/[?#]/)[0].trim();
  if (!path.startsWith('/') || path.length > 120) return null;
  if (!/^\/[A-Za-z0-9\-._~/]*$/.test(path)) return null;
  return path === '' ? '/' : path;
}

export function sanitizeSessionId(value: unknown): string | null {
  return typeof value === 'string' && UUID_RE.test(value.trim())
    ? value.trim().toLowerCase()
    : null;
}

export function sanitizeCourseId(value: unknown): string | null {
  return typeof value === 'string' && COURSE_IDS.has(value) ? value : null;
}

export function sanitizePlan(value: unknown): string | null {
  return isPlanSkuId(value) ? value : null;
}

export function sanitizeCurrency(value: unknown): 'AED' | 'USD' | null {
  return value === 'AED' || value === 'USD' ? value : null;
}

/** One-way dedupe token; the raw internal id is never stored. */
export function hashedDedupeKey(scope: string, internalId: string): string {
  const digest = createHash('sha256').update(internalId).digest('hex');
  return `${scope}:${digest.slice(0, 32)}`;
}

export type ClientEventValidation =
  | { ok: true; record: FunnelEventRecord }
  | { ok: false; error: string };

/** Strict allowlist validation for POST /api/events payloads. */
export function validateClientEvent(body: unknown): ClientEventValidation {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid event payload.' };
  }
  const raw = body as Record<string, unknown>;
  const event = raw.event;
  if (
    typeof event !== 'string' ||
    !(CLIENT_FUNNEL_EVENTS as readonly string[]).includes(event)
  ) {
    return { ok: false, error: 'Unknown or server-only event.' };
  }
  const route = sanitizeRoute(raw.route);
  if (event === 'page_visit' && (!route || !isKeyRoute(route))) {
    return { ok: false, error: 'Route is not a tracked key route.' };
  }
  if (event === 'pricing_view' && route !== '/pricing') {
    return { ok: false, error: 'pricing_view is only valid on /pricing.' };
  }
  const courseId = sanitizeCourseId(raw.courseId);
  if (
    (event === 'lesson1_start' || event === 'lesson1_complete') &&
    !courseId
  ) {
    return { ok: false, error: 'A valid courseId is required.' };
  }
  const sessionId = sanitizeSessionId(raw.sessionId);
  return {
    ok: true,
    record: {
      event: event as ClientFunnelEventName,
      sessionId,
      route,
      courseId,
      plan: sanitizePlan(raw.plan),
      currency: sanitizeCurrency(raw.currency),
      // One account_created per anonymous browser session, max.
      dedupeKey:
        event === 'account_created' && sessionId
          ? `account_created:anon:${sessionId}`
          : null,
    },
  };
}

export function isFunnelEventName(value: unknown): value is FunnelEventName {
  return (
    typeof value === 'string' &&
    (FUNNEL_EVENTS as readonly string[]).includes(value)
  );
}

/**
 * Insert one funnel event. Returns whether a row was persisted.
 * Never throws: missing env / missing table / duplicate dedupe key
 * all resolve to `false` so callers can ignore the result.
 */
export async function recordFunnelEvent(
  record: FunnelEventRecord
): Promise<boolean> {
  try {
    const client = createServiceRoleSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('funnel_events').insert({
      event_name: record.event,
      session_id: sanitizeSessionId(record.sessionId),
      route: sanitizeRoute(record.route),
      course_id: sanitizeCourseId(record.courseId),
      plan: sanitizePlan(record.plan),
      currency: sanitizeCurrency(record.currency),
      dedupe_key: record.dedupeKey ? record.dedupeKey.slice(0, 120) : null,
    });
    // Unique-violation on dedupe_key = already counted; not an error.
    return !error;
  } catch {
    return false;
  }
}

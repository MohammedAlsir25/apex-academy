/**
 * Privacy-light first-party funnel analytics (baseline month).
 *
 * What is sent to our own POST /api/events, and nothing else:
 *   event name (allowlist below), route path (no query string),
 *   course id / plan sku / currency when relevant, and a random
 *   anonymous session id stored in localStorage.
 * No cookies, no name/email/user id, no IP or user-agent storage,
 * no third-party analytics provider. The anonymous id is still an
 * identifier for this browser, so events are pseudonymous, not
 * anonymous in the strict sense — public copy says so plainly.
 * See docs/funnel-analytics.md.
 */

export const FUNNEL_EVENTS = [
  'page_visit',
  'lesson1_start',
  'lesson1_complete',
  'save_prompt_shown',
  'save_prompt_clicked',
  'save_prompt_dismissed',
  'account_created',
  'trial_start',
  'pricing_view',
  'checkout_start',
  'payment_success',
] as const;

export type FunnelEventName = (typeof FUNNEL_EVENTS)[number];

/**
 * Events the browser may report via /api/events. trial_start,
 * checkout_start and payment_success are recorded server-side only
 * (trial / checkout / webhook+verify routes) so they cannot be
 * spoofed from the client and are never double-counted.
 */
export const CLIENT_FUNNEL_EVENTS = [
  'page_visit',
  'lesson1_start',
  'lesson1_complete',
  'save_prompt_shown',
  'save_prompt_clicked',
  'save_prompt_dismissed',
  'account_created',
  'pricing_view',
] as const;

export type ClientFunnelEventName = (typeof CLIENT_FUNNEL_EVENTS)[number];

export interface FunnelEventFields {
  /** Path only, e.g. "/pricing". Query strings are stripped server-side too. */
  route?: string;
  courseId?: string | null;
  plan?: string | null;
  currency?: 'AED' | 'USD' | null;
}

const ANON_SESSION_KEY = 'apex_anon_session_v1';
const SENT_KEYS_KEY = 'apex_funnel_sent_v1';
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function randomUuid(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return crypto.randomUUID();
    }
  } catch {
    // fall through
  }
  // RFC 4122 v4 fallback for older browsers.
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Random per-browser id (localStorage). Never derived from identity. */
export function getAnonymousSessionId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const existing = window.localStorage.getItem(ANON_SESSION_KEY);
    if (existing && UUID_RE.test(existing)) return existing;
    const created = randomUuid();
    window.localStorage.setItem(ANON_SESSION_KEY, created);
    return created;
  } catch {
    return null;
  }
}

function alreadySent(key: string): boolean {
  try {
    const raw = window.sessionStorage.getItem(SENT_KEYS_KEY);
    const keys: string[] = raw ? JSON.parse(raw) : [];
    return Array.isArray(keys) && keys.includes(key);
  } catch {
    return false;
  }
}

function markSent(key: string): void {
  try {
    const raw = window.sessionStorage.getItem(SENT_KEYS_KEY);
    const keys: string[] = raw ? JSON.parse(raw) : [];
    const next = [...(Array.isArray(keys) ? keys : []), key].slice(-100);
    window.sessionStorage.setItem(SENT_KEYS_KEY, JSON.stringify(next));
  } catch {
    // Dedupe is best-effort; measurement must never break the page.
  }
}

/**
 * Fire-and-forget funnel event. `oncePerSessionKey` dedupes within the
 * browser tab session (e.g. one page_visit per route per session).
 * Never throws, never blocks navigation.
 */
export function trackEvent(
  name: ClientFunnelEventName,
  fields: FunnelEventFields = {},
  oncePerSessionKey?: string
): void {
  if (typeof window === 'undefined') return;
  try {
    if (oncePerSessionKey) {
      if (alreadySent(oncePerSessionKey)) return;
      markSent(oncePerSessionKey);
    }
    const payload = JSON.stringify({
      event: name,
      sessionId: getAnonymousSessionId(),
      route: fields.route ?? window.location.pathname,
      courseId: fields.courseId ?? null,
      plan: fields.plan ?? null,
      currency: fields.currency ?? null,
    });
    if (typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
      const queued = navigator.sendBeacon(
        '/api/events',
        new Blob([payload], { type: 'application/json' })
      );
      if (queued) return;
    }
    void fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Analytics is best-effort by design.
    });
  } catch {
    // Measurement must never break the page.
  }
}

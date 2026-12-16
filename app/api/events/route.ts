import { type NextRequest } from 'next/server';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { handleCorsPreflight } from '@/lib/server/cors';
import { recordFunnelEvent, validateClientEvent } from '@/lib/server/analytics';

/**
 * POST /api/events — first-party funnel analytics intake.
 * Allowlisted client events only (trial/checkout/payment are
 * server-recorded). No PII accepted or stored. Degrades to a silent
 * 202 no-op when Supabase env / migration 0004 is not in place yet,
 * so the browser never sees an analytics error.
 */

export async function OPTIONS(request: NextRequest) {
  return handleCorsPreflight(request);
}

export async function POST(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'funnel_events',
    limit: 120,
    windowMs: 60_000,
  });
  if (blockedResponse) return blockedResponse;

  let rawBody = '';
  try {
    rawBody = await request.text();
  } catch {
    return jsonWithCors(request, { error: 'Invalid event payload.' }, { status: 400 });
  }
  if (rawBody.length > 2_048) {
    return jsonWithCors(request, { error: 'Event payload too large.' }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return jsonWithCors(request, { error: 'Invalid JSON body.' }, { status: 400 });
  }

  const validation = validateClientEvent(body);
  if (!validation.ok) {
    return jsonWithCors(request, { error: validation.error }, { status: 400 });
  }

  const recorded = await recordFunnelEvent(validation.record);
  return jsonWithCors(request, { ok: true, recorded }, { status: 202 });
}

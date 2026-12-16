import { type NextRequest } from 'next/server';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { createSafeErrorResponse } from '@/lib/server/error-tracker';
import { grantSevenDayTrialForUser } from '@/lib/server/entitlements';
import { resolveBillingActor } from '@/lib/server/fallback-auth';
import {
  hashedDedupeKey,
  recordFunnelEvent,
  sanitizeSessionId,
} from '@/lib/server/analytics';

export async function POST(request: NextRequest) {
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const raw = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};

  const actor = await resolveBillingActor(request, raw.previewUserId);
  if (!actor) {
    return jsonWithCors(
      request,
      { error: 'Please sign in or create a free account to start your 7-day Apex Plus trial.' },
      { status: 401 }
    );
  }

  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'apex_plus_trial',
    limit: 12,
    windowMs: 60_000,
    userId: actor.userId,
  });
  if (blockedResponse) return blockedResponse;

  try {
    const result = await grantSevenDayTrialForUser(actor.userId);
    if (!result.alreadyClaimed) {
      // Server-recorded funnel event; dedupe key is a one-way hash.
      await recordFunnelEvent({
        event: 'trial_start',
        sessionId: sanitizeSessionId(raw.analyticsSessionId),
        route: '/pricing',
        dedupeKey: hashedDedupeKey('trial_start', actor.userId),
      });
    }
    return jsonWithCors(request, {
      ok: true,
      alreadyClaimed: result.alreadyClaimed,
      entitlement: result.entitlement,
    });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/billing/trial',
      error: err,
      publicMessage: 'Unable to activate your 7-day Apex Plus trial right now.',
      actorHint: actor.userId,
    });
  }
}

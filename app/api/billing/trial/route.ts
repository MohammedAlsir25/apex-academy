import { type NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { createSafeErrorResponse } from '@/lib/server/error-tracker';
import { grantSevenDayTrialForUser } from '@/lib/server/entitlements';

function sanitizePreviewUserId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (/^preview_[a-zA-Z0-9_-]{3,80}$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  let actorUserId: string | null = null;

  if (supabase) {
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData?.user) {
      return jsonWithCors(
        request,
        { error: 'Please sign in or create a free account to start your 7-day Apex Plus trial.' },
        { status: 401 }
      );
    }
    actorUserId = userData.user.id;
  } else {
    let body: unknown = null;
    try {
      body = await request.json();
    } catch {
      body = null;
    }
    const raw = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
    actorUserId = sanitizePreviewUserId(raw.previewUserId);
    if (!actorUserId) {
      return jsonWithCors(
        request,
        { error: 'Please create or sign in to a learner account to start your 7-day trial.' },
        { status: 401 }
      );
    }
  }

  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'apex_plus_trial',
    limit: 12,
    windowMs: 60_000,
    userId: actorUserId,
  });
  if (blockedResponse) return blockedResponse;

  try {
    const result = await grantSevenDayTrialForUser(actorUserId);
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
      actorHint: actorUserId ?? undefined,
    });
  }
}

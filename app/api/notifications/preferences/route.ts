import { type NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationPreferences,
} from '@/lib/email-templates';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { createSafeErrorResponse } from '@/lib/server/error-tracker';

export async function GET(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return jsonWithCors(request, { preferences: DEFAULT_NOTIFICATION_PREFERENCES });
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return jsonWithCors(request, { error: 'Authentication required.' }, { status: 401 });
  }

  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'learner_preferences_read',
    limit: 60,
    windowMs: 60_000,
    userId: userData.user.id,
  });
  if (blockedResponse) return blockedResponse;

  const { data: profile } = await supabase
    .from('profiles')
    .select('notification_preferences')
    .eq('id', userData.user.id)
    .maybeSingle();

  return jsonWithCors(request, {
    preferences: {
      ...DEFAULT_NOTIFICATION_PREFERENCES,
      ...((profile?.notification_preferences as Partial<NotificationPreferences> | null) ?? {}),
    },
  });
}

export async function PATCH(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return jsonWithCors(
      request,
      { error: 'Supabase is not configured in this environment.' },
      { status: 400 }
    );
  }

  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) {
    return jsonWithCors(request, { error: 'Authentication required.' }, { status: 401 });
  }

  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'learner_preferences_write',
    limit: 30,
    windowMs: 60_000,
    userId: user.id,
  });
  if (blockedResponse) return blockedResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonWithCors(request, { error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return jsonWithCors(request, { error: 'Invalid payload.' }, { status: 400 });
  }

  const raw = body as Record<string, unknown>;
  const preferences: NotificationPreferences = {
    welcome: typeof raw.welcome === 'boolean' ? raw.welcome : true,
    completion: typeof raw.completion === 'boolean' ? raw.completion : true,
    weeklyStreak: typeof raw.weeklyStreak === 'boolean' ? raw.weeklyStreak : true,
  };

  try {
    const { error } = await supabase
      .from('profiles')
      .update({
        notification_preferences: preferences,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (error) throw error;
    return jsonWithCors(request, { preferences });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/notifications/preferences',
      error: err,
      publicMessage: 'Could not save notification preferences.',
      actorHint: user.id,
    });
  }
}

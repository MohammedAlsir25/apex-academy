import { type NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getCourseById } from '@/lib/curriculum';
import { sanitizeCourseId } from '@/lib/security';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { createSafeErrorResponse } from '@/lib/server/error-tracker';
import { recordSpendAndCheckBudget } from '@/lib/server/spend-guard';

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return jsonWithCors(request, { ok: false, reason: 'supabase_unconfigured' });
  }

  const { data: userData, error: userErr } = await supabase.auth.getUser();
  const user = userData?.user;
  if (userErr || !user) {
    return jsonWithCors(request, { error: 'Authentication required.' }, { status: 401 });
  }

  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'learner_enrollments',
    limit: 60,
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
    return jsonWithCors(request, { error: 'Invalid request payload.' }, { status: 400 });
  }

  const raw = body as Record<string, unknown>;
  const courseId = sanitizeCourseId(typeof raw.courseId === 'string' ? raw.courseId : null);
  const course = courseId ? getCourseById(courseId) : undefined;
  if (!courseId || !course) {
    return jsonWithCors(request, { error: 'Valid courseId is required.' }, { status: 400 });
  }

  const rawIndex = typeof raw.currentModuleIndex === 'number' ? raw.currentModuleIndex : 0;
  const boundedIndex = Math.max(
    0,
    Math.min(course.modules.length - 1, Math.floor(rawIndex))
  );
  const expectedVersion =
    typeof raw.expectedVersion === 'number' && raw.expectedVersion >= 1
      ? Math.floor(raw.expectedVersion)
      : null;

  try {
    await recordSpendAndCheckBudget('api_writes', 1);

    const { data: existing } = await supabase
      .from('enrollments')
      .select('id, version, current_module_index')
      .eq('user_id', user.id)
      .eq('course_id', courseId)
      .maybeSingle();

    const nowIso = new Date().toISOString();

    if (!existing) {
      const { data: inserted, error: insErr } = await supabase
        .from('enrollments')
        .insert({
          user_id: user.id,
          course_id: courseId,
          current_module_index: boundedIndex,
          version: 1,
          updated_at: nowIso,
        })
        .select('id, course_id, current_module_index, version, updated_at')
        .maybeSingle();

      if (insErr?.code === '23505') {
        const { data: raced } = await supabase
          .from('enrollments')
          .select('id, course_id, current_module_index, version, updated_at')
          .eq('user_id', user.id)
          .eq('course_id', courseId)
          .maybeSingle();
        return jsonWithCors(request, { ok: true, enrollment: raced });
      }
      if (insErr) throw insErr;

      return jsonWithCors(request, { ok: true, enrollment: inserted }, { status: 201 });
    }

    const currentVersion = Number(existing.version ?? 1);
    if (expectedVersion !== null && expectedVersion !== currentVersion) {
      return jsonWithCors(
        request,
        {
          error: 'Enrollment state changed in another session.',
          conflict: true,
          serverVersion: currentVersion,
          serverModuleIndex: existing.current_module_index,
        },
        { status: 409 }
      );
    }

    const nextVersion = currentVersion + 1;
    const { data: updated, error: updErr } = await supabase
      .from('enrollments')
      .update({
        current_module_index: boundedIndex,
        version: nextVersion,
        updated_at: nowIso,
      })
      .eq('user_id', user.id)
      .eq('course_id', courseId)
      .eq('version', currentVersion)
      .select('id, course_id, current_module_index, version, updated_at')
      .maybeSingle();

    if (updErr) throw updErr;
    if (!updated) {
      return jsonWithCors(
        request,
        { error: 'Concurrent enrollment update detected. Please retry.', conflict: true },
        { status: 409 }
      );
    }

    return jsonWithCors(request, { ok: true, enrollment: updated });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/learner/enrollments',
      error: err,
      publicMessage: 'Unable to save course enrollment right now.',
      actorHint: user.id,
    });
  }
}

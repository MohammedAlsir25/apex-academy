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
    scope: 'learner_milestones',
    limit: 90,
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

  const moduleId = typeof raw.moduleId === 'string' ? raw.moduleId.trim() : '';
  const validModule = course.modules.find((m) => m.id === moduleId);
  if (!validModule) {
    return jsonWithCors(
      request,
      { error: 'Module does not belong to the specified course.' },
      { status: 400 }
    );
  }

  const record =
    raw.record && typeof raw.record === 'object'
      ? (raw.record as Record<string, unknown>)
      : null;

  if (!record) {
    return jsonWithCors(request, { error: 'Milestone record payload is required.' }, { status: 400 });
  }

  const completed = Boolean(record.completed);
  const completedAt =
    completed && typeof record.completedAt === 'string'
      ? record.completedAt
      : completed
        ? new Date().toISOString()
        : null;

  const codeDraft =
    typeof record.codeDraft === 'string' ? record.codeDraft.slice(0, 40_000) : undefined;
  const scratchpadCode =
    typeof record.scratchpadCode === 'string'
      ? record.scratchpadCode.slice(0, 20_000)
      : undefined;

  const serializedRecordSize = JSON.stringify(record).length;
  if (serializedRecordSize > 65_000) {
    return jsonWithCors(
      request,
      { error: 'Milestone payload exceeds maximum allowed size.' },
      { status: 413 }
    );
  }

  const expectedVersion =
    typeof raw.expectedVersion === 'number' && raw.expectedVersion >= 1
      ? Math.floor(raw.expectedVersion)
      : null;

  const artifactPayload = {
    curriculumVersion: 2,
    codeDraft,
    scratchpadCode,
    deliverableValues:
      record.deliverableValues && typeof record.deliverableValues === 'object'
        ? record.deliverableValues
        : undefined,
    quizPassed: typeof record.quizPassed === 'boolean' ? record.quizPassed : undefined,
    revealedHintCount:
      typeof record.revealedHintCount === 'number'
        ? Math.max(0, Math.min(20, Math.floor(record.revealedHintCount)))
        : undefined,
    notes: Array.isArray(record.notes) ? record.notes.slice(0, 30) : undefined,
    rubricSubmission:
      record.rubricSubmission && typeof record.rubricSubmission === 'object'
        ? record.rubricSubmission
        : undefined,
  };

  try {
    await recordSpendAndCheckBudget('api_writes', 1);

    const { data: existing } = await supabase
      .from('milestone_progress')
      .select('id, version')
      .eq('user_id', user.id)
      .eq('course_id', courseId)
      .eq('module_id', moduleId)
      .maybeSingle();

    const nowIso = new Date().toISOString();

    if (!existing) {
      const { data: inserted, error: insErr } = await supabase
        .from('milestone_progress')
        .insert({
          user_id: user.id,
          course_id: courseId,
          module_id: moduleId,
          completed,
          completed_at: completedAt,
          artifact_payload: artifactPayload,
          version: 1,
          updated_at: nowIso,
        })
        .select('id, module_id, completed, version, updated_at')
        .maybeSingle();

      if (insErr?.code === '23505') {
        return jsonWithCors(
          request,
          { error: 'Concurrent milestone creation detected. Reloading latest state.', conflict: true },
          { status: 409 }
        );
      }
      if (insErr) throw insErr;

      return jsonWithCors(request, { ok: true, milestone: inserted }, { status: 201 });
    }

    const currentVersion = Number(existing.version ?? 1);
    if (expectedVersion !== null && expectedVersion !== currentVersion) {
      return jsonWithCors(
        request,
        {
          error: 'Newer milestone progress already exists in your account.',
          conflict: true,
          serverVersion: currentVersion,
        },
        { status: 409 }
      );
    }

    const { data: updated, error: updErr } = await supabase
      .from('milestone_progress')
      .update({
        completed,
        completed_at: completedAt,
        artifact_payload: artifactPayload,
        version: currentVersion + 1,
        updated_at: nowIso,
      })
      .eq('user_id', user.id)
      .eq('course_id', courseId)
      .eq('module_id', moduleId)
      .eq('version', currentVersion)
      .select('id, module_id, completed, version, updated_at')
      .maybeSingle();

    if (updErr) throw updErr;
    if (!updated) {
      return jsonWithCors(
        request,
        { error: 'Concurrent milestone save conflict. Please retry.', conflict: true },
        { status: 409 }
      );
    }

    return jsonWithCors(request, { ok: true, milestone: updated });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/learner/milestones',
      error: err,
      publicMessage: 'Could not save milestone progress right now.',
      actorHint: user.id,
    });
  }
}

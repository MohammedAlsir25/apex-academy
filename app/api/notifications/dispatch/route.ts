import { type NextRequest } from 'next/server';
import {
  createServerSupabaseClient,
  createServiceRoleSupabaseClient,
} from '@/lib/supabase/server';
import { dispatchTransactionalEmail } from '@/lib/email-provider';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  renderCompletionEmail,
  renderWelcomeEmail,
  type NotificationPreferences,
} from '@/lib/email-templates';
import {
  hasDispatchedInMemory,
  maskEmailAddress,
  recordAuditEntryInMemory,
} from '@/lib/notification-log';
import { sanitizeCourseId } from '@/lib/security';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { createSafeErrorResponse } from '@/lib/server/error-tracker';
import { recordSpendAndCheckBudget } from '@/lib/server/spend-guard';

declare global {
  var __apexDispatchInFlightLocks: Set<string> | undefined;
}

function getInFlightLocks(): Set<string> {
  if (!globalThis.__apexDispatchInFlightLocks) {
    globalThis.__apexDispatchInFlightLocks = new Set<string>();
  }
  return globalThis.__apexDispatchInFlightLocks;
}

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return jsonWithCors(request, { dispatched: false, reason: 'supabase_unconfigured' });
  }

  const { data: userData, error: userErr } = await supabase.auth.getUser();
  const user = userData?.user;
  if (userErr || !user || !user.email) {
    return jsonWithCors(
      request,
      { error: 'Authentication required to trigger learner notifications.' },
      { status: 401 }
    );
  }

  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'learner_notifications_dispatch',
    limit: 15,
    windowMs: 60_000,
    userId: user.id,
  });
  if (blockedResponse) return blockedResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonWithCors(request, { error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return jsonWithCors(request, { error: 'Invalid request body.' }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const eventType = payload.eventType;
  if (eventType !== 'welcome' && eventType !== 'course_completion') {
    return jsonWithCors(request, { error: 'Unsupported notification event.' }, { status: 400 });
  }

  const requestOrigin = request.nextUrl.origin;
  const appUrl = process.env.APP_URL?.trim() || requestOrigin;

  try {
    const { data: profileRow } = await supabase
      .from('profiles')
      .select('full_name, notification_preferences')
      .eq('id', user.id)
      .maybeSingle();

    const prefs: NotificationPreferences = {
      ...DEFAULT_NOTIFICATION_PREFERENCES,
      ...((profileRow?.notification_preferences as Partial<NotificationPreferences> | null) ?? {}),
    };

    const learnerName =
      profileRow?.full_name ||
      (typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '') ||
      user.email.split('@')[0];

    const courseId =
      eventType === 'course_completion'
        ? sanitizeCourseId(String(payload.courseId ?? ''))
        : null;
    if (eventType === 'course_completion' && !courseId) {
      return jsonWithCors(request, { error: 'Valid courseId is required.' }, { status: 400 });
    }

    // Verify course completion against the learner's real certificate row (never trust client score/code)
    let certCourseTitle = '';
    let certTrack = '';
    let certCapstoneTitle = '';
    let certScore = 0;
    let certVerificationCode = '';

    if (eventType === 'course_completion' && courseId) {
      const { data: certRow } = await supabase
        .from('capstone_certificates')
        .select('course_title, track, capstone_title, rubric_score, verification_code')
        .eq('user_id', user.id)
        .eq('course_id', courseId)
        .maybeSingle();

      if (!certRow) {
        return jsonWithCors(
          request,
          { error: 'Verified certificate record not found for your account.' },
          { status: 403 }
        );
      }

      certCourseTitle = String(certRow.course_title ?? certRow.capstone_title);
      certTrack = String(certRow.track ?? 'Apex Academy');
      certCapstoneTitle = String(certRow.capstone_title);
      certScore = Number(certRow.rubric_score);
      certVerificationCode = String(certRow.verification_code);
    }

    const idempotencyKey =
      eventType === 'welcome'
        ? `welcome:${user.id}`
        : `course_completion:${user.id}:${courseId}`;

    // Atomic in-memory mutex lock + DB unique reservation BEFORE calling external email provider
    const locks = getInFlightLocks();
    if (hasDispatchedInMemory(idempotencyKey) || locks.has(idempotencyKey)) {
      return jsonWithCors(request, { dispatched: false, reason: 'already_sent' });
    }
    locks.add(idempotencyKey);

    try {
      const optedIn = eventType === 'welcome' ? prefs.welcome : prefs.completion;
      const rendered =
        eventType === 'welcome'
          ? renderWelcomeEmail({ learnerName, appUrl })
          : renderCompletionEmail({
              learnerName,
              courseTitle: certCourseTitle,
              track: certTrack,
              capstoneTitle: certCapstoneTitle,
              rubricScore: certScore,
              verificationCode: certVerificationCode,
              appUrl,
            });

      const writer = createServiceRoleSupabaseClient();
      const masked = maskEmailAddress(user.email);

      if (writer) {
        const { error: lockErr } = await writer.from('email_notifications_log').insert({
          user_id: user.id,
          event_type: eventType,
          course_id: courseId,
          recipient_masked: masked,
          provider: 'preview',
          status: optedIn ? 'processing' : 'skipped',
          subject: rendered.subject.slice(0, 240),
          error_detail: optedIn ? null : 'Learner opted out of this email category.',
          idempotency_key: idempotencyKey,
        });

        // Unique violation means another request already claimed this notification
        if (lockErr?.code === '23505') {
          return jsonWithCors(request, { dispatched: false, reason: 'already_sent' });
        }
      }

      if (!optedIn) {
        const entry = recordAuditEntryInMemory({
          userId: user.id,
          eventType,
          courseId,
          recipientMasked: masked,
          provider: 'preview',
          status: 'skipped',
          subject: rendered.subject,
          externalMessageId: null,
          errorDetail: 'Learner opted out of this email category.',
          idempotencyKey,
        });
        return jsonWithCors(request, { dispatched: false, status: 'skipped', entry });
      }

      const spendCheck = await recordSpendAndCheckBudget('email_sends', 1);
      if (!spendCheck.allowed) {
        if (writer) {
          await writer
            .from('email_notifications_log')
            .update({
              status: 'failed',
              error_detail: 'Daily email spend cap reached.',
            })
            .eq('idempotency_key', idempotencyKey);
        }
        return jsonWithCors(
          request,
          { dispatched: false, status: 'skipped', reason: 'spend_cap_reached' },
          { status: 429 }
        );
      }

      const outcome = await dispatchTransactionalEmail(
        {
          to: user.email,
          subject: rendered.subject,
          html: rendered.html,
          text: rendered.text,
          tag: eventType,
        },
        'auto'
      );

      const entry = recordAuditEntryInMemory({
        userId: user.id,
        eventType,
        courseId,
        recipientMasked: masked,
        provider: outcome.provider,
        status: outcome.status,
        subject: rendered.subject,
        externalMessageId: outcome.externalMessageId,
        errorDetail: outcome.errorDetail,
        idempotencyKey,
      });

      if (writer) {
        await writer
          .from('email_notifications_log')
          .update({
            provider: entry.provider,
            status: entry.status,
            external_message_id: entry.externalMessageId,
            error_detail: entry.errorDetail,
          })
          .eq('idempotency_key', idempotencyKey);
      }

      return jsonWithCors(request, {
        dispatched: outcome.status === 'sent',
        status: outcome.status,
        provider: outcome.provider,
      });
    } finally {
      locks.delete(idempotencyKey);
    }
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/notifications/dispatch',
      error: err,
      publicMessage: 'Unable to dispatch notification right now.',
      actorHint: user.id,
    });
  }
}

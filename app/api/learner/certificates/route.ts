import { randomBytes } from 'node:crypto';
import { type NextRequest } from 'next/server';
import {
  createServerSupabaseClient,
  createServiceRoleSupabaseClient,
} from '@/lib/supabase/server';
import { getCourseById } from '@/lib/curriculum';
import { COURSE_SKILLS_VERIFIED } from '@/lib/module-study-data';
import { renderCompletionEmail } from '@/lib/email-templates';
import { isSafeHttpUrl, sanitizeCourseId } from '@/lib/security';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { createSafeErrorResponse } from '@/lib/server/error-tracker';
import { enqueueBackgroundJob } from '@/lib/server/background-jobs';
import { listUserEntitlementsAndOrders } from '@/lib/server/entitlements';
import { recordSpendAndCheckBudget } from '@/lib/server/spend-guard';
import { canMintCourseCertificate } from '@/lib/pricing';

function mintVerificationCode(courseId: string): string {
  const year = new Date().getUTCFullYear();
  const prefix = courseId
    .replace(/[^a-z0-9]/gi, '')
    .slice(0, 4)
    .toUpperCase();
  const suffix = randomBytes(3).toString('hex').toUpperCase();
  return `APEX-${year}-${prefix}-${suffix}`;
}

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
    scope: 'learner_certificates',
    limit: 20,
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

  const capstoneModule = course.modules[course.modules.length - 1];
  const rubricCriteria = capstoneModule?.rubricCriteria ?? [];

  const capstoneTitle =
    typeof raw.capstoneTitle === 'string' && raw.capstoneTitle.trim().length > 0
      ? raw.capstoneTitle.trim().slice(0, 200)
      : course.capstoneTitle;

  const capstoneSummary =
    typeof raw.capstoneSummary === 'string' && raw.capstoneSummary.trim().length >= 20
      ? raw.capstoneSummary.trim().slice(0, 2000)
      : '';

  if (!capstoneSummary) {
    return jsonWithCors(
      request,
      { error: 'Capstone summary of at least 20 characters is required.' },
      { status: 400 }
    );
  }

  const rawArtifactUrl = typeof raw.artifactUrl === 'string' ? raw.artifactUrl.trim() : '';
  const artifactUrl = rawArtifactUrl && isSafeHttpUrl(rawArtifactUrl) ? rawArtifactUrl : '';

  const providedBreakdown = Array.isArray(raw.rubricBreakdown) ? raw.rubricBreakdown : [];
  if (rubricCriteria.length > 0 && providedBreakdown.length === 0) {
    return jsonWithCors(
      request,
      { error: 'Mentor rubric evaluation breakdown is required.' },
      { status: 400 }
    );
  }

  // Recompute rubric score strictly from authoritative course rubric weights
  let computedScore = 0;
  const verifiedBreakdown = rubricCriteria.map((criterion) => {
    const match = providedBreakdown.find(
      (b): b is { criterion?: unknown; passed?: unknown } =>
        Boolean(b && typeof b === 'object' && (b as { criterion?: unknown }).criterion === criterion.criterion)
    );
    const passed = Boolean(match?.passed);
    const earned = passed ? criterion.weight : 0;
    computedScore += earned;
    return {
      criterion: criterion.criterion,
      earned,
      max: criterion.weight,
      passed,
    };
  });

  if (computedScore < 80) {
    return jsonWithCors(
      request,
      {
        error: `Verified rubric score (${computedScore}/100) is below the 80-point certificate threshold.`,
      },
      { status: 422 }
    );
  }

  try {
    await recordSpendAndCheckBudget('api_writes', 1);

    // Return existing server-issued certificate idempotently if already minted for this user & course
    const { data: existingCert } = await supabase
      .from('capstone_certificates')
      .select('*')
      .eq('user_id', user.id)
      .eq('course_id', courseId)
      .maybeSingle();

    if (existingCert) {
      return jsonWithCors(request, {
        ok: true,
        alreadyIssued: true,
        certificate: {
          courseId: existingCert.course_id,
          courseTitle: existingCert.course_title ?? course.title,
          track: existingCert.track ?? course.track,
          verificationCode: existingCert.verification_code,
          learnerName: existingCert.learner_name,
          capstoneTitle: existingCert.capstone_title,
          capstoneSummary: existingCert.capstone_summary,
          artifactUrl: existingCert.artifact_url ?? '',
          rubricScore: existingCert.rubric_score,
          rubricBreakdown: Array.isArray(existingCert.rubric_breakdown)
            ? existingCert.rubric_breakdown
            : verifiedBreakdown,
          skillsVerified: Array.isArray(existingCert.skills_verified)
            ? existingCert.skills_verified
            : COURSE_SKILLS_VERIFIED[courseId] ?? [],
          instructorName: existingCert.instructor_name ?? course.instructor.name,
          instructorRole: existingCert.instructor_role ?? course.instructor.role,
          instructorOrg: existingCert.instructor_org ?? course.instructor.organization,
          issuedAt: existingCert.issued_at,
        },
      });
    }

    // Verify prerequisite lessons in server DB before minting
    const { data: milestoneRows } = await supabase
      .from('milestone_progress')
      .select('module_id, completed')
      .eq('user_id', user.id)
      .eq('course_id', courseId);

    const completedSet = new Set(
      (milestoneRows ?? []).filter((r) => Boolean(r.completed)).map((r) => String(r.module_id))
    );
    const minimumRequiredCompleted = Math.max(1, course.modules.length - 1);
    if (completedSet.size < minimumRequiredCompleted) {
      return jsonWithCors(
        request,
        {
          error: `Complete at least ${minimumRequiredCompleted} prerequisite lessons (${completedSet.size} recorded) before claiming your verified certificate.`,
        },
        { status: 422 }
      );
    }

    // Verify certificate minting entitlement (Pro, Course/Bundle unlock, Team seat, or Paid Certificate Pass)
    const { entitlements } = await listUserEntitlementsAndOrders(user.id);
    if (!canMintCourseCertificate(entitlements, courseId, course.track)) {
      return jsonWithCors(
        request,
        {
          error:
            'Claiming a verified certificate requires Apex Pro, a Single Course/Track unlock, or the Paid Verified Certificate Pass.',
          requiresUpgrade: true,
        },
        { status: 402 }
      );
    }

    const { data: profileRow } = await supabase
      .from('profiles')
      .select('full_name, notification_preferences')
      .eq('id', user.id)
      .maybeSingle();

    const learnerName =
      profileRow?.full_name ||
      (typeof raw.learnerName === 'string' && raw.learnerName.trim()
        ? raw.learnerName.trim().slice(0, 120)
        : 'Learner');

    const verificationCode = mintVerificationCode(courseId);
    const issuedAt = new Date().toISOString();
    const skillsVerified = COURSE_SKILLS_VERIFIED[courseId] ?? course.outcomes.slice(0, 4);

    // Use service role client for insert since direct browser certificate writes are locked down
    const writer = createServiceRoleSupabaseClient() ?? supabase;
    const { data: inserted, error: insErr } = await writer
      .from('capstone_certificates')
      .upsert(
        {
          user_id: user.id,
          course_id: courseId,
          course_title: course.title,
          track: course.track,
          verification_code: verificationCode,
          learner_name: learnerName,
          capstone_title: capstoneTitle,
          capstone_summary: capstoneSummary,
          artifact_url: artifactUrl,
          rubric_score: computedScore,
          rubric_breakdown: verifiedBreakdown,
          skills_verified: skillsVerified,
          instructor_name: course.instructor.name,
          instructor_role: course.instructor.role,
          instructor_org: course.instructor.organization,
          issued_at: issuedAt,
        },
        { onConflict: 'user_id,course_id' }
      )
      .select('*')
      .maybeSingle();

    if (insErr) throw insErr;

    const finalCert = {
      courseId,
      courseTitle: course.title,
      track: course.track,
      verificationCode: inserted?.verification_code ?? verificationCode,
      learnerName,
      capstoneTitle,
      capstoneSummary,
      artifactUrl,
      rubricScore: computedScore,
      rubricBreakdown: verifiedBreakdown,
      skillsVerified,
      instructorName: course.instructor.name,
      instructorRole: course.instructor.role,
      instructorOrg: course.instructor.organization,
      issuedAt: inserted?.issued_at ?? issuedAt,
    };

    // Enqueue completion email asynchronously via idempotent background job queue
    const prefs = (profileRow?.notification_preferences ?? {}) as { completion?: boolean };
    if (user.email && prefs.completion !== false) {
      const appUrl = process.env.APP_URL?.trim() || request.nextUrl.origin;
      const rendered = renderCompletionEmail({
        learnerName,
        courseTitle: course.title,
        track: course.track,
        capstoneTitle,
        rubricScore: computedScore,
        verificationCode: finalCert.verificationCode,
        appUrl,
      });

      await enqueueBackgroundJob({
        jobType: 'send_transactional_email',
        idempotencyKey: `course_completion:${user.id}:${courseId}`,
        payload: {
          userId: user.id,
          eventType: 'course_completion',
          courseId,
          to: user.email,
          subject: rendered.subject,
          html: rendered.html,
          text: rendered.text,
          tag: 'course_completion',
        },
      });
    }

    return jsonWithCors(request, { ok: true, certificate: finalCert }, { status: 201 });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/learner/certificates',
      error: err,
      publicMessage: 'Unable to mint verified certificate right now.',
      actorHint: user.id,
    });
  }
}

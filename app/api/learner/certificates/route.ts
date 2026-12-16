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
import { evaluateRubricPass, getCapstoneRubric } from '@/lib/capstone-rubrics';
import {
  evaluateSqlCapstone,
  parseSqlQueryPack,
  SQL_CAPSTONE_COURSE_ID,
} from '@/lib/sql-capstone';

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

  const capstoneRubric = getCapstoneRubric(courseId);
  const rubricCriteria = capstoneRubric?.criteria ?? [];
  const artefactText = typeof raw.artefactText === 'string' ? raw.artefactText.trim() : '';
  if (!artefactText && !(typeof raw.artifactUrl === 'string' && raw.artifactUrl.trim())) {
    return jsonWithCors(request, { error: 'Artefact pack submission (text or link) is required; a brief alone cannot pass.' }, { status: 400 });
  }

  const capstoneTitle =
    typeof raw.capstoneTitle === 'string' && raw.capstoneTitle.trim().length > 0
      ? raw.capstoneTitle.trim().slice(0, 200)
      : course.capstoneTitle;

  const capstoneSummary =
    typeof raw.capstoneSummary === 'string' && raw.capstoneSummary.trim().length >= 20
      ? raw.capstoneSummary.trim().slice(0, 4000)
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
  const isSqlCapstone = courseId === SQL_CAPSTONE_COURSE_ID;
  if (!isSqlCapstone && rubricCriteria.length > 0 && providedBreakdown.length === 0) {
    return jsonWithCors(
      request,
      { error: 'Rubric evaluation breakdown is required.' },
      { status: 400 }
    );
  }

  // SQL-01: SQL scores are derived server-side by executing the submitted
  // Q1–Q4 query pack against the seeded tables. Any learner-supplied
  // breakdown is ignored, so typed scores cannot mint a certificate.
  // Other courses: structured self-check breakdown, recomputed strictly
  // from the published rubric: >=80 AND >=half in each core.
  const verifiedBreakdown = isSqlCapstone
    ? evaluateSqlCapstone(parseSqlQueryPack(artefactText), capstoneSummary).breakdown
    : rubricCriteria.map((criterion) => {
        const match = providedBreakdown.find(
          (b): b is { criterion?: unknown; earned?: unknown } =>
            Boolean(b && typeof b === 'object' && (b as { criterion?: unknown }).criterion === criterion.name)
        );
        const earned = Math.max(0, Math.min(criterion.weight, Math.round(Number(match?.earned) || 0)));
        return { criterion: criterion.name, earned, max: criterion.weight, passed: earned >= criterion.weight / 2 };
      });
  const gate = capstoneRubric
    ? evaluateRubricPass(capstoneRubric, verifiedBreakdown)
    : { total: 0, passed: false, coreFailures: [] as string[] };
  const computedScore = gate.total;
  if (!gate.passed) {
    return jsonWithCors(
      request,
      {
        error: `Rubric gate not met (${computedScore}/100; pass needs 80+ and half marks in each core criterion${gate.coreFailures.length ? `; below half: ${gate.coreFailures.join(', ')}` : ''}).`,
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
          instructorName: existingCert.instructor_name ?? 'Apex Academic Board',
          instructorRole: existingCert.instructor_role ?? 'Curriculum Review Council',
          instructorOrg: existingCert.instructor_org ?? 'Apex Academy',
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
            'Claiming a verified certificate requires Apex Plus (7-day free trial or paid access) or a Team seat.',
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
          instructor_name: 'Apex Academic Board',
          instructor_role: 'Curriculum Review Council',
          instructor_org: 'Apex Academy',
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
      instructorName: 'Apex Academic Board',
      instructorRole: 'Curriculum Review Council',
      instructorOrg: 'Apex Academy',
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

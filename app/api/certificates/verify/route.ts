import { type NextRequest } from 'next/server';
import {
  createServerSupabaseClient,
  createServiceRoleSupabaseClient,
} from '@/lib/supabase/server';
import { isValidVerificationCode } from '@/lib/security';
import { getSampleCertificateByCode } from '@/lib/sample-credentials';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { captureServerError } from '@/lib/server/error-tracker';

function formatPublicCertificate(row: Record<string, unknown>) {
  return {
    courseId: row.course_id,
    courseTitle: row.course_title ?? row.capstone_title,
    track: row.track ?? 'Apex Academy Track',
    verificationCode: row.verification_code,
    learnerName: row.learner_name,
    capstoneTitle: row.capstone_title,
    capstoneSummary: row.capstone_summary,
    artifactUrl: row.artifact_url ?? '',
    rubricScore: row.rubric_score,
    rubricBreakdown: [],
    skillsVerified: Array.isArray(row.skills_verified) ? row.skills_verified : [],
    instructorName: row.instructor_name ?? undefined,
    instructorRole: row.instructor_role ?? undefined,
    instructorOrg: row.instructor_org ?? undefined,
    issuedAt: row.issued_at,
  };
}

export async function GET(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'certificates_verify',
    limit: 30,
    windowMs: 60_000,
  });
  if (blockedResponse) return blockedResponse;

  const code = request.nextUrl.searchParams.get('code')?.trim() ?? '';

  if (!code || !isValidVerificationCode(code)) {
    return jsonWithCors(
      request,
      { error: 'Please provide a valid credential verification ID.' },
      { status: 400 }
    );
  }

  const sampleMatch = getSampleCertificateByCode(code);
  if (sampleMatch) {
    return jsonWithCors(request, {
      configured: true,
      found: true,
      isSampleDemo: true,
      certificate: sampleMatch.record,
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return jsonWithCors(request, { configured: false, found: false });
  }

  try {
    const { data, error } = await supabase.rpc('verify_certificate_by_code', {
      p_code: code,
    });

    if (error) {
      const errorCode = typeof error.code === 'string' ? error.code : '';
      const isSchemaUnmigrated =
        errorCode === 'PGRST202' ||
        errorCode === '42883' ||
        errorCode === '42P01' ||
        error.message?.includes('verify_certificate_by_code');

      if (isSchemaUnmigrated) {
        // Fallback to privileged non-PII query if service role is configured
        const serviceClient = createServiceRoleSupabaseClient();
        if (serviceClient) {
          const { data: fallbackRow, error: fallbackError } = await serviceClient
            .from('capstone_certificates')
            .select(
              'course_id, course_title, track, verification_code, learner_name, capstone_title, capstone_summary, artifact_url, rubric_score, skills_verified, instructor_name, instructor_role, instructor_org, issued_at'
            )
            .ilike('verification_code', code)
            .maybeSingle();

          if (!fallbackError && fallbackRow) {
            return jsonWithCors(request, {
              configured: true,
              found: true,
              certificate: formatPublicCertificate(fallbackRow as Record<string, unknown>),
            });
          }
          if (!fallbackError) {
            return jsonWithCors(request, { configured: true, found: false });
          }
        }
        // Database schema is not migrated yet; respond gracefully without emitting false alarm
        return jsonWithCors(request, { configured: false, found: false });
      }

      await captureServerError({
        route: '/api/certificates/verify',
        severity: 'warn',
        error,
        context: { codePrefix: code.slice(0, 8), pgCode: errorCode },
      });
      return jsonWithCors(request, { configured: true, found: false });
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (!row) {
      return jsonWithCors(request, { configured: true, found: false });
    }

    return jsonWithCors(request, {
      configured: true,
      found: true,
      certificate: formatPublicCertificate(row as Record<string, unknown>),
    });
  } catch (err) {
    await captureServerError({
      route: '/api/certificates/verify',
      severity: 'error',
      error: err,
      context: { codePrefix: code.slice(0, 8) },
    });
    return jsonWithCors(request, { configured: true, found: false });
  }
}

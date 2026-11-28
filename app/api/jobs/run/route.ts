import { timingSafeEqual } from 'node:crypto';
import { type NextRequest } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { processPendingJobs } from '@/lib/server/background-jobs';
import { createSafeErrorResponse } from '@/lib/server/error-tracker';

function verifyCronSecret(request: NextRequest): boolean {
  const configured = process.env.CRON_SECRET?.trim() ?? '';
  if (configured.length < 12) return false;
  const auth = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ?? '';
  if (!auth) return false;
  const a = Buffer.from(auth, 'utf8');
  const b = Buffer.from(configured, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'jobs_run',
    limit: 30,
    windowMs: 60_000,
    enforceOriginOnMutation: false,
  });
  if (blockedResponse) return blockedResponse;

  const isCron = verifyCronSecret(request);
  const admin = isCron ? null : await verifyAdminRequest(request);

  if (!isCron && !admin?.authorized) {
    return jsonWithCors(
      request,
      { error: 'Authorized admin session or valid CRON_SECRET is required.' },
      { status: 401 }
    );
  }

  try {
    const summary = await processPendingJobs(15);
    return jsonWithCors(request, { ok: true, summary });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/jobs/run',
      error: err,
      publicMessage: 'Background job runner failed.',
      actorHint: admin?.authorized ? admin.email : 'cron',
    });
  }
}

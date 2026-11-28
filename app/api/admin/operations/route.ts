import { type NextRequest } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import {
  createServiceRoleSupabaseClient,
  isServerSupabaseConfigured,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';
import { getEmailProviderConfigStatus } from '@/lib/email-provider';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import {
  createSafeErrorResponse,
  listTrackedErrors,
  resolveTrackedError,
} from '@/lib/server/error-tracker';
import { getSpendStatusReport, updateSpendRules } from '@/lib/server/spend-guard';
import {
  enqueueBackgroundJob,
  listBackgroundJobs,
  processPendingJobs,
  retryBackgroundJob,
} from '@/lib/server/background-jobs';
import {
  createBackupSnapshot,
  getBackupSnapshotById,
  listBackupSnapshots,
  rollbackToSnapshot,
} from '@/lib/server/backups';
import { listWebhookEvents } from '@/lib/server/webhooks';

export async function GET(request: NextRequest) {
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return jsonWithCors(request, { error: 'Admin authentication required.' }, { status: 401 });
  }

  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'admin_operations_read',
    limit: 60,
    windowMs: 60_000,
    userId: auth.email,
  });
  if (blockedResponse) return blockedResponse;

  // Optional backup download mode (?downloadBackupId=...)
  const downloadId = request.nextUrl.searchParams.get('downloadBackupId')?.trim();
  if (downloadId) {
    if (!/^[a-zA-Z0-9_-]{4,80}$/.test(downloadId)) {
      return jsonWithCors(request, { error: 'Invalid backup snapshot identifier.' }, { status: 400 });
    }
    const snapshot = await getBackupSnapshotById(downloadId);
    if (!snapshot) {
      return jsonWithCors(request, { error: 'Backup snapshot not found.' }, { status: 404 });
    }
    return jsonWithCors(request, { snapshot });
  }

  try {
    const start = Date.now();
    let dbReachable = false;
    let dbLatencyMs: number | null = null;
    let migrations: Array<{ version: string; description: string; appliedAt: string }> = [];

    const serviceClient = createServiceRoleSupabaseClient();
    if (serviceClient) {
      try {
        const { data, error } = await serviceClient
          .from('schema_migrations')
          .select('version, description, applied_at')
          .order('version', { ascending: true });
        dbLatencyMs = Date.now() - start;
        if (!error) {
          dbReachable = true;
          migrations = (data ?? []).map((m) => ({
            version: String(m.version),
            description: String(m.description),
            appliedAt: String(m.applied_at),
          }));
        } else {
          const probe = await serviceClient.from('profiles').select('id', { count: 'exact', head: true });
          dbReachable = !probe.error;
        }
      } catch {
        dbLatencyMs = Date.now() - start;
      }
    }

    const [errors, spend, jobs, backups, webhooks] = await Promise.all([
      listTrackedErrors(35),
      getSpendStatusReport(),
      listBackgroundJobs(30),
      listBackupSnapshots(15),
      listWebhookEvents(25),
    ]);

    return jsonWithCors(request, {
      health: {
        supabaseConfigured: isServerSupabaseConfigured,
        serviceRoleConfigured: isServiceRoleConfigured,
        dbReachable,
        dbLatencyMs,
        migrations,
        targetMigration: '0002',
        emailStatus: getEmailProviderConfigStatus(),
      },
      errors,
      spend,
      jobs,
      backups,
      webhooks,
    });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/admin/operations',
      error: err,
      publicMessage: 'Could not load admin operations telemetry.',
      actorHint: auth.email,
    });
  }
}

export async function POST(request: NextRequest) {
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return jsonWithCors(request, { error: 'Admin authentication required.' }, { status: 401 });
  }

  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'admin_operations_write',
    limit: 30,
    windowMs: 60_000,
    userId: auth.email,
  });
  if (blockedResponse) return blockedResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonWithCors(request, { error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return jsonWithCors(request, { error: 'Invalid request payload.' }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const action = payload.action;

  try {
    if (action === 'run_jobs') {
      const result = await processPendingJobs(15);
      return jsonWithCors(request, { ok: true, result, jobs: await listBackgroundJobs(30) });
    }

    if (action === 'enqueue_weekly_digest') {
      const queued = await enqueueBackgroundJob({
        jobType: 'weekly_streak_digest',
        idempotencyKey: `weekly_digest_run:${new Date().toISOString().slice(0, 13)}`,
        payload: { triggeredBy: auth.email },
      });
      return jsonWithCors(request, {
        ok: true,
        deduplicated: queued.deduplicated,
        jobs: await listBackgroundJobs(30),
      });
    }

    if (action === 'retry_job') {
      const jobId = typeof payload.jobId === 'string' ? payload.jobId.trim() : '';
      if (!jobId || !/^[a-zA-Z0-9_-]{4,80}$/.test(jobId)) {
        return jsonWithCors(request, { error: 'Valid jobId is required.' }, { status: 400 });
      }
      const ok = await retryBackgroundJob(jobId);
      return jsonWithCors(request, { ok, jobs: await listBackgroundJobs(30) });
    }

    if (action === 'resolve_error') {
      const errorId = typeof payload.errorId === 'string' ? payload.errorId.trim() : '';
      if (!errorId || !/^[a-zA-Z0-9_-]{4,80}$/.test(errorId)) {
        return jsonWithCors(request, { error: 'Valid errorId is required.' }, { status: 400 });
      }
      const ok = await resolveTrackedError(errorId);
      return jsonWithCors(request, { ok, errors: await listTrackedErrors(35) });
    }

    if (action === 'update_spend_rules') {
      const updated = await updateSpendRules({
        dailyEmailCap:
          typeof payload.dailyEmailCap === 'number' ? payload.dailyEmailCap : undefined,
        dailyApiCap: typeof payload.dailyApiCap === 'number' ? payload.dailyApiCap : undefined,
        warningThresholdPct:
          typeof payload.warningThresholdPct === 'number'
            ? payload.warningThresholdPct
            : undefined,
        haltEmailsOnCap:
          typeof payload.haltEmailsOnCap === 'boolean' ? payload.haltEmailsOnCap : undefined,
      });
      return jsonWithCors(request, {
        ok: true,
        rules: updated,
        spend: await getSpendStatusReport(),
      });
    }

    if (action === 'create_backup') {
      const label =
        typeof payload.label === 'string' && payload.label.trim().length > 0
          ? payload.label.trim()
          : `Manual Backup ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`;
      const snapshot = await createBackupSnapshot({ label, createdBy: auth.email });
      return jsonWithCors(request, {
        ok: true,
        snapshotId: snapshot.id,
        backups: await listBackupSnapshots(15),
      });
    }

    if (action === 'rollback_backup') {
      const snapshotId = typeof payload.snapshotId === 'string' ? payload.snapshotId.trim() : '';
      if (!snapshotId || !/^[a-zA-Z0-9_-]{4,80}$/.test(snapshotId)) {
        return jsonWithCors(request, { error: 'Valid snapshotId is required.' }, { status: 400 });
      }
      const rollbackResult = await rollbackToSnapshot({
        snapshotId,
        actorEmail: auth.email,
      });
      if (!rollbackResult.ok) {
        return jsonWithCors(
          request,
          { error: rollbackResult.error || 'Rollback failed.' },
          { status: 400 }
        );
      }
      return jsonWithCors(request, {
        ok: true,
        rollbackResult,
        backups: await listBackupSnapshots(15),
      });
    }

    return jsonWithCors(request, { error: 'Unsupported operations action.' }, { status: 400 });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/admin/operations',
      error: err,
      publicMessage: 'Admin operations command failed.',
      actorHint: auth.email,
    });
  }
}

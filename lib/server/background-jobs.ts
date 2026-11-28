import { randomBytes } from 'node:crypto';
import { createServiceRoleSupabaseClient } from '@/lib/supabase/server';
import { dispatchTransactionalEmail, type EmailProviderChoice } from '@/lib/email-provider';
import { maskEmailAddress, recordAuditEntryInMemory } from '@/lib/notification-log';
import { captureServerError } from './error-tracker';
import { recordSpendAndCheckBudget } from './spend-guard';
import { createBackupSnapshot } from './backups';

export type BackgroundJobType =
  | 'send_transactional_email'
  | 'weekly_streak_digest'
  | 'backup_snapshot';

export type BackgroundJobStatus =
  | 'queued'
  | 'processing'
  | 'completed'
  | 'retrying'
  | 'dead_letter';

export interface BackgroundJobRecord {
  id: string;
  jobType: BackgroundJobType;
  idempotencyKey: string | null;
  payload: Record<string, unknown>;
  status: BackgroundJobStatus;
  attempts: number;
  maxAttempts: number;
  nextRunAt: string;
  lastError: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

declare global {
  var __apexBackgroundJobs: BackgroundJobRecord[] | undefined;
}

function getMemoryJobs(): BackgroundJobRecord[] {
  if (!globalThis.__apexBackgroundJobs) {
    globalThis.__apexBackgroundJobs = [];
  }
  return globalThis.__apexBackgroundJobs;
}

export async function enqueueBackgroundJob(params: {
  jobType: BackgroundJobType;
  idempotencyKey?: string | null;
  payload: Record<string, unknown>;
  maxAttempts?: number;
}): Promise<{ enqueued: boolean; deduplicated: boolean; job: BackgroundJobRecord }> {
  const now = new Date().toISOString();
  const idempotencyKey = params.idempotencyKey?.trim() || null;
  const maxAttempts = params.maxAttempts ?? 3;
  const memJobs = getMemoryJobs();

  if (idempotencyKey) {
    const existingMem = memJobs.find((j) => j.idempotencyKey === idempotencyKey);
    if (existingMem) {
      return { enqueued: false, deduplicated: true, job: existingMem };
    }
  }

  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      if (idempotencyKey) {
        const { data: existingDb } = await serviceClient
          .from('background_jobs')
          .select('*')
          .eq('idempotency_key', idempotencyKey)
          .maybeSingle();

        if (existingDb) {
          return {
            enqueued: false,
            deduplicated: true,
            job: mapDbJob(existingDb),
          };
        }
      }

      const { data: inserted, error } = await serviceClient
        .from('background_jobs')
        .insert({
          job_type: params.jobType,
          idempotency_key: idempotencyKey,
          payload: params.payload,
          status: 'queued',
          attempts: 0,
          max_attempts: maxAttempts,
          next_run_at: now,
        })
        .select('*')
        .maybeSingle();

      if (!error && inserted) {
        const mapped = mapDbJob(inserted);
        memJobs.unshift(mapped);
        if (memJobs.length > 100) memJobs.length = 100;
        return { enqueued: true, deduplicated: false, job: mapped };
      }

      // Unique constraint conflict means another concurrent request beat us atomically
      if (error?.code === '23505' && idempotencyKey) {
        const { data: winner } = await serviceClient
          .from('background_jobs')
          .select('*')
          .eq('idempotency_key', idempotencyKey)
          .maybeSingle();
        if (winner) {
          return { enqueued: false, deduplicated: true, job: mapDbJob(winner) };
        }
      }
    } catch {
      // Fallback to in-memory queue
    }
  }

  const fallbackJob: BackgroundJobRecord = {
    id: `job_${Date.now().toString(36)}_${randomBytes(3).toString('hex')}`,
    jobType: params.jobType,
    idempotencyKey,
    payload: params.payload,
    status: 'queued',
    attempts: 0,
    maxAttempts,
    nextRunAt: now,
    lastError: null,
    completedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  memJobs.unshift(fallbackJob);
  if (memJobs.length > 100) memJobs.length = 100;
  return { enqueued: true, deduplicated: false, job: fallbackJob };
}

function mapDbJob(row: Record<string, unknown>): BackgroundJobRecord {
  return {
    id: String(row.id),
    jobType: row.job_type as BackgroundJobType,
    idempotencyKey: row.idempotency_key ? String(row.idempotency_key) : null,
    payload: (row.payload as Record<string, unknown>) ?? {},
    status: row.status as BackgroundJobStatus,
    attempts: Number(row.attempts ?? 0),
    maxAttempts: Number(row.max_attempts ?? 3),
    nextRunAt: String(row.next_run_at),
    lastError: row.last_error ? String(row.last_error) : null,
    completedAt: row.completed_at ? String(row.completed_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

async function executeJob(job: BackgroundJobRecord): Promise<void> {
  if (job.jobType === 'backup_snapshot') {
    const label = String(job.payload.label ?? `Scheduled Snapshot ${new Date().toISOString().slice(0, 10)}`);
    const createdBy = String(job.payload.createdBy ?? 'background-worker');
    await createBackupSnapshot({ label, createdBy });
    return;
  }

  if (job.jobType === 'send_transactional_email') {
    const budget = await recordSpendAndCheckBudget('email_sends', 1);
    if (!budget.allowed) {
      throw new Error(`Daily email spend cap reached (${budget.observed}/${budget.cap}).`);
    }

    const to = String(job.payload.to ?? '');
    const subject = String(job.payload.subject ?? 'Apex Academy Update');
    const html = String(job.payload.html ?? '');
    const text = String(job.payload.text ?? '');
    const tag = String(job.payload.tag ?? 'background_job');
    const provider = (job.payload.provider as EmailProviderChoice) ?? 'auto';
    const userId = job.payload.userId ? String(job.payload.userId) : null;
    const courseId = job.payload.courseId ? String(job.payload.courseId) : null;
    const eventType = (job.payload.eventType as 'welcome' | 'course_completion' | 'weekly_streak') ?? 'welcome';

    if (!to) throw new Error('Missing recipient email in background job payload.');

    const outcome = await dispatchTransactionalEmail({ to, subject, html, text, tag }, provider);
    if (outcome.status === 'failed') {
      throw new Error(outcome.errorDetail || 'Transactional email dispatch failed.');
    }

    const masked = maskEmailAddress(to);
    recordAuditEntryInMemory({
      userId,
      eventType,
      courseId,
      recipientMasked: masked,
      provider: outcome.provider,
      status: outcome.status,
      subject,
      externalMessageId: outcome.externalMessageId,
      errorDetail: outcome.errorDetail,
      idempotencyKey: job.idempotencyKey,
    });

    const serviceClient = createServiceRoleSupabaseClient();
    if (serviceClient && job.idempotencyKey) {
      await serviceClient.from('email_notifications_log').upsert(
        {
          user_id: userId,
          event_type: eventType,
          course_id: courseId,
          recipient_masked: masked,
          provider: outcome.provider,
          status: outcome.status,
          subject: subject.slice(0, 240),
          external_message_id: outcome.externalMessageId,
          error_detail: outcome.errorDetail,
          idempotency_key: job.idempotencyKey,
        },
        { onConflict: 'idempotency_key' }
      );
    }
    return;
  }

  if (job.jobType === 'weekly_streak_digest') {
    // Batched N+1-free weekly digest execution via service role
    const serviceClient = createServiceRoleSupabaseClient();
    if (!serviceClient) return;

    const weekKey = new Date().toISOString().slice(0, 10);
    const { data: profiles } = await serviceClient
      .from('profiles')
      .select('id, full_name, study_streak, notification_preferences')
      .limit(200);

    if (!profiles || profiles.length === 0) return;

    const candidateKeys = profiles.map((p) => `weekly_streak:${p.id}:${weekKey}`);
    const [{ data: existingLogs }, { data: usersList }] = await Promise.all([
      serviceClient
        .from('email_notifications_log')
        .select('idempotency_key')
        .in('idempotency_key', candidateKeys),
      serviceClient.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    ]);

    const sentKeys = new Set((existingLogs ?? []).map((r) => r.idempotency_key));
    const emailByUserId = new Map<string, string>();
    for (const u of usersList?.users ?? []) {
      if (u.id && u.email) emailByUserId.set(u.id, u.email);
    }

    for (const p of profiles) {
      const prefs = (p.notification_preferences ?? {}) as { weeklyStreak?: boolean };
      const key = `weekly_streak:${p.id}:${weekKey}`;
      if (prefs.weeklyStreak === false || sentKeys.has(key)) continue;
      const email = emailByUserId.get(String(p.id));
      if (!email) continue;

      await enqueueBackgroundJob({
        jobType: 'send_transactional_email',
        idempotencyKey: key,
        payload: {
          userId: p.id,
          eventType: 'weekly_streak',
          to: email,
          subject: `${Number(p.study_streak ?? 1)}-day study streak — weekly Apex Academy digest`,
          html: `<p>Keep going, ${String(p.full_name || 'Learner')}! Jump back into your next Apex Academy lesson.</p>`,
          text: `Keep going, ${String(p.full_name || 'Learner')}! Jump back into your next Apex Academy lesson.`,
          tag: 'weekly_streak',
        },
      });
    }
  }
}

export async function processPendingJobs(limit = 10): Promise<{
  processed: number;
  completed: number;
  retrying: number;
  deadLettered: number;
}> {
  const now = new Date();
  const nowIso = now.toISOString();
  const serviceClient = createServiceRoleSupabaseClient();

  let candidates: BackgroundJobRecord[] = [];
  if (serviceClient) {
    try {
      const { data } = await serviceClient
        .from('background_jobs')
        .select('*')
        .in('status', ['queued', 'retrying'])
        .lte('next_run_at', nowIso)
        .order('next_run_at', { ascending: true })
        .limit(limit);
      candidates = (data ?? []).map((r) => mapDbJob(r));
    } catch {
      candidates = [];
    }
  } else {
    candidates = getMemoryJobs()
      .filter(
        (j) =>
          (j.status === 'queued' || j.status === 'retrying') &&
          new Date(j.nextRunAt).getTime() <= now.getTime()
      )
      .slice(0, limit);
  }

  let completed = 0;
  let retrying = 0;
  let deadLettered = 0;

  for (const job of candidates) {
    // Atomic worker claim guard to prevent concurrent workers double-executing the same job
    if (serviceClient) {
      const { data: claimed } = await serviceClient
        .from('background_jobs')
        .update({ status: 'processing', updated_at: new Date().toISOString() })
        .eq('id', job.id)
        .in('status', ['queued', 'retrying'])
        .select('id')
        .maybeSingle();

      if (!claimed) continue;
    } else {
      if (job.status !== 'queued' && job.status !== 'retrying') continue;
      job.status = 'processing';
    }

    const nextAttempts = job.attempts + 1;
    try {
      await executeJob(job);
      const finishedAt = new Date().toISOString();
      job.status = 'completed';
      job.attempts = nextAttempts;
      job.completedAt = finishedAt;
      job.updatedAt = finishedAt;
      job.lastError = null;
      completed += 1;

      if (serviceClient) {
        await serviceClient
          .from('background_jobs')
          .update({
            status: 'completed',
            attempts: nextAttempts,
            completed_at: finishedAt,
            updated_at: finishedAt,
            last_error: null,
          })
          .eq('id', job.id);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message.slice(0, 300) : 'Background job failed';
      const exhausted = nextAttempts >= job.maxAttempts;
      const nextStatus: BackgroundJobStatus = exhausted ? 'dead_letter' : 'retrying';
      const backoffMs = Math.pow(2, nextAttempts) * 30 * 1000;
      const nextRunAt = new Date(Date.now() + backoffMs).toISOString();

      job.status = nextStatus;
      job.attempts = nextAttempts;
      job.lastError = message;
      job.nextRunAt = nextRunAt;
      job.updatedAt = new Date().toISOString();

      if (exhausted) {
        deadLettered += 1;
        await captureServerError({
          route: `background-job:${job.jobType}`,
          severity: 'error',
          error: err,
          context: { jobId: job.id, attempts: nextAttempts },
        });
      } else {
        retrying += 1;
      }

      if (serviceClient) {
        await serviceClient
          .from('background_jobs')
          .update({
            status: nextStatus,
            attempts: nextAttempts,
            last_error: message,
            next_run_at: nextRunAt,
            updated_at: job.updatedAt,
          })
          .eq('id', job.id);
      }
    }
  }

  return {
    processed: candidates.length,
    completed,
    retrying,
    deadLettered,
  };
}

export async function listBackgroundJobs(limit = 30): Promise<BackgroundJobRecord[]> {
  const mem = [...getMemoryJobs()].slice(0, limit);
  const serviceClient = createServiceRoleSupabaseClient();
  if (!serviceClient) return mem;

  try {
    const { data } = await serviceClient
      .from('background_jobs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (!data || data.length === 0) return mem;
    return data.map((r) => mapDbJob(r));
  } catch {
    return mem;
  }
}

export async function retryBackgroundJob(jobId: string): Promise<boolean> {
  const nowIso = new Date().toISOString();
  let found = false;

  for (const job of getMemoryJobs()) {
    if (job.id === jobId) {
      job.status = 'queued';
      job.attempts = 0;
      job.nextRunAt = nowIso;
      job.lastError = null;
      job.updatedAt = nowIso;
      found = true;
    }
  }

  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const { error } = await serviceClient
        .from('background_jobs')
        .update({
          status: 'queued',
          attempts: 0,
          next_run_at: nowIso,
          last_error: null,
          updated_at: nowIso,
        })
        .eq('id', jobId);
      if (!error) found = true;
    } catch {
      // Ignore
    }
  }

  return found;
}

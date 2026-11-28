import { type NextRequest } from 'next/server';
import {
  createServiceRoleSupabaseClient,
  isServerSupabaseConfigured,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';
import { getEmailProviderConfigStatus } from '@/lib/email-provider';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { getSpendStatusReport } from '@/lib/server/spend-guard';
import { listBackgroundJobs } from '@/lib/server/background-jobs';
import { listTrackedErrors } from '@/lib/server/error-tracker';

export async function GET(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'health',
    limit: 60,
    windowMs: 60_000,
  });
  if (blockedResponse) return blockedResponse;

  const start = Date.now();
  let dbReachable = false;
  let dbLatencyMs: number | null = null;
  let appliedMigrations: string[] = [];
  let dbCheckNote = 'Supabase environment variables not configured (preview memory mode active).';

  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const { data, error } = await serviceClient
        .from('schema_migrations')
        .select('version')
        .order('version', { ascending: true });
      dbLatencyMs = Date.now() - start;
      if (!error) {
        dbReachable = true;
        appliedMigrations = (data ?? []).map((r) => String(r.version));
        dbCheckNote = 'Live PostgreSQL database connected and verified.';
      } else {
        // Fallback probe on profiles if schema_migrations hasn't been migrated yet
        const probe = await serviceClient.from('profiles').select('id', { count: 'exact', head: true });
        dbReachable = !probe.error;
        dbCheckNote = probe.error
          ? 'Connected to Supabase, run migration 0002 to enable full schema tracking.'
          : 'Live PostgreSQL connected (migration 0002 pending).';
      }
    } catch {
      dbLatencyMs = Date.now() - start;
      dbReachable = false;
      dbCheckNote = 'Database probe failed.';
    }
  } else if (isServerSupabaseConfigured) {
    dbCheckNote = 'Public Supabase client configured; add SUPABASE_SERVICE_ROLE_KEY for privileged server checks.';
  }

  const [spend, jobs, errors] = await Promise.all([
    getSpendStatusReport(),
    listBackgroundJobs(50),
    listTrackedErrors(50),
  ]);

  const emailStatus = getEmailProviderConfigStatus();
  const openErrors = errors.filter((e) => !e.resolved).length;
  const deadLetterJobs = jobs.filter((j) => j.status === 'dead_letter').length;
  const pendingJobs = jobs.filter((j) => j.status === 'queued' || j.status === 'retrying').length;

  const overallStatus =
    isServiceRoleConfigured && !dbReachable
      ? 'degraded'
      : deadLetterJobs > 0 || spend.emailCircuitOpen
        ? 'warning'
        : 'healthy';

  return jsonWithCors(request, {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    database: {
      supabaseConfigured: isServerSupabaseConfigured,
      serviceRoleConfigured: isServiceRoleConfigured,
      reachable: dbReachable,
      latencyMs: dbLatencyMs,
      appliedMigrations,
      targetMigration: '0002',
      note: dbCheckNote,
    },
    guards: {
      webhookAuthFailClosed: emailStatus.webhookSecretConfigured,
      emailAdapter: emailStatus.activeProvider,
      emailCircuitOpen: spend.emailCircuitOpen,
      pendingJobs,
      deadLetterJobs,
      unresolvedErrors: openErrors,
    },
  });
}

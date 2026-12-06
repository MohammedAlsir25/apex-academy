'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  HardDrive,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Webhook,
} from 'lucide-react';
import type { TrackedErrorEntry } from '@/lib/server/error-tracker';
import type { SpendStatusReport } from '@/lib/server/spend-guard';
import type { BackgroundJobRecord } from '@/lib/server/background-jobs';
import type { WebhookEventRecord } from '@/lib/server/webhooks';
import { AdminApiVolumeChart } from './AdminApiVolumeChart';

interface OperationsSnapshotSummary {
  id: string;
  label: string;
  schemaVersion: string;
  createdBy: string;
  rowCounts: {
    profiles: number;
    enrollments: number;
    milestones: number;
    certificates: number;
  };
  createdAt: string;
}

interface AdminOperationsPayload {
  health: {
    supabaseConfigured: boolean;
    serviceRoleConfigured: boolean;
    dbReachable: boolean;
    dbLatencyMs: number | null;
    migrations: Array<{ version: string; description: string; appliedAt: string }>;
    targetMigration: string;
    emailStatus: {
      activeProvider: string;
      webhookSecretConfigured: boolean;
    };
  };
  errors: TrackedErrorEntry[];
  spend: SpendStatusReport;
  jobs: BackgroundJobRecord[];
  backups: OperationsSnapshotSummary[];
  webhooks: WebhookEventRecord[];
}

interface AdminOperationsPanelProps {
  bearerToken: string | null;
}

export function AdminOperationsPanel({ bearerToken }: AdminOperationsPanelProps) {
  const [data, setData] = useState<AdminOperationsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Spend rules editable form
  const [emailCapInput, setEmailCapInput] = useState('500');
  const [apiCapInput, setApiCapInput] = useState('5000');
  const [warningPctInput, setWarningPctInput] = useState('80');
  const [haltEmailsOnCap, setHaltEmailsOnCap] = useState(true);

  // Backup label + inline rollback confirmation
  const [backupLabel, setBackupLabel] = useState('');
  const [confirmRollbackId, setConfirmRollbackId] = useState<string | null>(null);

  const authHeaders = useCallback((): HeadersInit => {
    return bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {};
  }, [bearerToken]);

  const fetchOperationsPayload = useCallback(async (): Promise<{
    payload?: AdminOperationsPayload;
    errorText?: string;
  }> => {
    try {
      const res = await fetch('/api/admin/operations', {
        headers: authHeaders(),
        cache: 'no-store',
      });
      if (!res.ok) {
        return { errorText: 'Failed to load backend operations telemetry.' };
      }
      const payload = (await res.json()) as AdminOperationsPayload;
      return { payload };
    } catch {
      return { errorText: 'Unable to reach operations endpoint.' };
    }
  }, [authHeaders]);

  const applyOperationsResult = useCallback(
    (result: { payload?: AdminOperationsPayload; errorText?: string }) => {
      if (result.payload) {
        setData(result.payload);
        setEmailCapInput(String(result.payload.spend.rules.dailyEmailCap));
        setApiCapInput(String(result.payload.spend.rules.dailyApiCap));
        setWarningPctInput(String(result.payload.spend.rules.warningThresholdPct));
        setHaltEmailsOnCap(result.payload.spend.rules.haltEmailsOnCap);
      } else if (result.errorText) {
        setNotice({ type: 'err', text: result.errorText });
      }
      setLoading(false);
    },
    []
  );

  const loadOperations = useCallback(async () => {
    const result = await fetchOperationsPayload();
    applyOperationsResult(result);
  }, [fetchOperationsPayload, applyOperationsResult]);

  useEffect(() => {
    let active = true;
    void fetchOperationsPayload().then((result) => {
      if (!active) return;
      applyOperationsResult(result);
    });
    return () => {
      active = false;
    };
  }, [fetchOperationsPayload, applyOperationsResult]);

  const runAction = async (action: string, extra: Record<string, unknown> = {}) => {
    setBusyAction(action);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/operations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ action, ...extra }),
      });
      const json = (await res.json()) as Record<string, unknown>;
      if (!res.ok) {
        setNotice({ type: 'err', text: String(json.error ?? 'Operation failed.') });
        return;
      }

      if (action === 'run_jobs') {
        const r = json.result as { processed?: number; completed?: number; retrying?: number } | undefined;
        setNotice({
          type: 'ok',
          text: `Processed ${r?.processed ?? 0} queued jobs (${r?.completed ?? 0} completed, ${r?.retrying ?? 0} retrying).`,
        });
      } else if (action === 'enqueue_weekly_digest') {
        setNotice({
          type: 'ok',
          text: json.deduplicated
            ? 'Weekly digest job was already queued for this hour.'
            : 'Weekly digest batch job queued for execution.',
        });
      } else if (action === 'retry_job') {
        setNotice({ type: 'ok', text: 'Job re-queued for execution.' });
      } else if (action === 'resolve_error') {
        setNotice({ type: 'ok', text: 'Error marked as resolved.' });
      } else if (action === 'update_spend_rules') {
        setNotice({ type: 'ok', text: 'Spend alert thresholds saved.' });
      } else if (action === 'create_backup') {
        setBackupLabel('');
        setNotice({ type: 'ok', text: 'Point-in-time snapshot created.' });
      } else if (action === 'rollback_backup') {
        setConfirmRollbackId(null);
        const rb = json.rollbackResult as { preRollbackSnapshotId?: string } | undefined;
        setNotice({
          type: 'ok',
          text: `Rollback completed cleanly. Safety checkpoint saved (${rb?.preRollbackSnapshotId ?? 'auto'}).`,
        });
      }

      await loadOperations();
    } catch {
      setNotice({ type: 'err', text: 'Network error executing admin command.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadSnapshot = async (snapshotId: string) => {
    setBusyAction(`download_${snapshotId}`);
    try {
      const res = await fetch(
        `/api/admin/operations?downloadBackupId=${encodeURIComponent(snapshotId)}`,
        { headers: authHeaders(), cache: 'no-store' }
      );
      const json = (await res.json()) as { snapshot?: Record<string, unknown>; error?: string };
      if (!res.ok || !json.snapshot) {
        setNotice({ type: 'err', text: json.error || 'Could not download snapshot.' });
        return;
      }
      const blob = new Blob([JSON.stringify(json.snapshot, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `apex-backup-${snapshotId}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      setNotice({ type: 'err', text: 'Snapshot download failed.' });
    } finally {
      setBusyAction(null);
    }
  };

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        <div className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-sm">
        <p className="text-sm text-[#475569]">Could not retrieve operations telemetry.</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void loadOperations();
          }}
          className="tactile-press mt-4 px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer"
        >
          Retry Health Check
        </button>
      </div>
    );
  }

  const unresolvedErrors = data.errors.filter((e) => !e.resolved);

  return (
    <div className="space-y-8">
      {/* Action Feedback Banner */}
      {notice && (
        <div
          role={notice.type === 'err' ? 'alert' : 'status'}
          className={`rounded-xl px-4 py-3 text-xs font-semibold flex items-center justify-between gap-3 border ${
            notice.type === 'err'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-[#EFF6FF] border-[#0056D2]/25 text-[#0F172A]'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'err' ? (
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[#475569] hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 1. Live Database, Migrations & Security Guards Strip */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0056D2]">
              <Database className="w-4 h-4 text-[#F2A900]" />
              <span>Live Database, Schema &amp; Security Guards</span>
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-[#0F172A]">
              PostgreSQL Readiness &amp; Runtime Protections
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void loadOperations()}
            disabled={loading}
            className="tactile-press inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-xs font-bold text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#0056D2] ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Telemetry</span>
          </button>
        </div>

        <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <p className="text-xs text-[#64748B]">Live Database Status</p>
            <p className="mt-1 text-base font-extrabold text-[#0F172A]">
              {data.health.dbReachable
                ? 'Connected (Live DB)'
                : data.health.supabaseConfigured
                  ? 'Awaiting Service Key'
                  : 'Preview Memory Store'}
            </p>
            <p className="mt-0.5 text-xs font-mono tabular-nums text-[#0056D2] font-semibold">
              {data.health.dbLatencyMs !== null ? `${data.health.dbLatencyMs} ms latency` : 'Local mode'}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#64748B]">Schema Migration Version</p>
            <p className="mt-1 text-base font-extrabold font-mono tabular-nums text-[#0F172A]">
              {data.health.migrations.length > 0
                ? `v${data.health.migrations[data.health.migrations.length - 1].version}`
                : `Target v${data.health.targetMigration}`}
            </p>
            <p className="mt-0.5 text-xs text-[#64748B]">Up &amp; Down SQL scripts ready</p>
          </div>

          <div>
            <p className="text-xs text-[#64748B]">Webhook Auth Policy</p>
            <p className="mt-1 text-base font-extrabold text-[#0F172A]">
              {data.health.emailStatus.webhookSecretConfigured
                ? 'Fail-Closed (HMAC + Replay)'
                : 'Fail-Closed (Secret Unset)'}
            </p>
            <p className="mt-0.5 text-xs text-[#64748B]">5-min timestamp replay guard</p>
          </div>

          <div>
            <p className="text-xs text-[#64748B]">CORS &amp; Rate Limits</p>
            <p className="mt-1 text-base font-extrabold text-[#0F172A]">Origin Allowlist Active</p>
            <p className="mt-0.5 text-xs text-[#64748B]">Sliding-window per-route caps</p>
          </div>
        </div>
      </section>

      {/* 2. Daily API Call Volume vs DAILY_API_CALL_CAP (Recharts) */}
      <AdminApiVolumeChart spend={data.spend} />

      {/* 3. Daily Spend Guard & Alert Thresholds */}
      <section className="rounded-2xl bg-white text-[#00205B] border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#003087]">
              <ShieldAlert className="w-4 h-4 text-[#F2A900]" />
              <span>Spend Guard &amp; Quota Alerts ({data.spend.usageDate})</span>
            </div>
            <h2 className="mt-1 text-lg font-extrabold">Daily Usage Caps &amp; Circuit Breakers</h2>
          </div>

          <span
            className={`text-xs font-bold px-3 py-1 rounded-md border whitespace-nowrap ${
              data.spend.emailCircuitOpen
                ? 'bg-red-50 border-red-200 text-red-700'
                : data.spend.emailUtilizationPct >= data.spend.rules.warningThresholdPct
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            {data.spend.emailCircuitOpen
              ? 'Tripped: Email Cap Reached'
              : data.spend.emailUtilizationPct >= data.spend.rules.warningThresholdPct
                ? 'Warning: Approaching Cap'
                : 'Nominal: Within Budget'}
          </span>
        </div>

        <div className="p-6 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span>Daily Outbound Emails</span>
                <span className="font-mono tabular-nums">
                  {data.spend.counters.email_sends} / {data.spend.rules.dailyEmailCap} (
                  {data.spend.emailUtilizationPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    data.spend.emailUtilizationPct >= 100
                      ? 'bg-[#DC2626]'
                      : data.spend.emailUtilizationPct >= data.spend.rules.warningThresholdPct
                        ? 'bg-[#D97706]'
                        : 'bg-[#003087]'
                  }`}
                  style={{ width: `${data.spend.emailUtilizationPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span>Daily Authenticated API Writes</span>
                <span className="font-mono tabular-nums">
                  {data.spend.counters.api_writes} / {data.spend.rules.dailyApiCap} (
                  {data.spend.apiUtilizationPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-[#003087] transition-all"
                  style={{ width: `${data.spend.apiUtilizationPct}%` }}
                />
              </div>
            </div>

            {data.spend.alerts.length > 0 && (
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <p className="text-xs font-bold text-[#00205B]">Triggered Alerts</p>
                {data.spend.alerts.slice(0, 4).map((alert) => (
                  <div
                    key={alert.id}
                    className={`text-xs px-3 py-2 rounded-lg border flex items-center justify-between gap-2 ${
                      alert.level === 'exceeded'
                        ? 'bg-red-50 border-red-200 text-red-800'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    <span>{alert.message}</span>
                    <span className="font-mono text-[11px] uppercase shrink-0">
                      {alert.level}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-4 border-t lg:border-t-0 lg:border-l border-slate-200 pt-5 lg:pt-0 lg:pl-8">
            <p className="text-xs font-bold uppercase tracking-wider text-[#003087]">
              Configure Alert Thresholds
            </p>
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#00205B]/75 mb-1">
                  Daily Email Cap
                </label>
                <input
                  type="number"
                  min={1}
                  value={emailCapInput}
                  onChange={(e) => setEmailCapInput(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#00205B]/75 mb-1">
                  Daily API Cap
                </label>
                <input
                  type="number"
                  min={10}
                  value={apiCapInput}
                  onChange={(e) => setApiCapInput(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#00205B]/75 mb-1">
                  Alert at (%)
                </label>
                <input
                  type="number"
                  min={10}
                  max={99}
                  value={warningPctInput}
                  onChange={(e) => setWarningPctInput(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono tabular-nums"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#00205B] cursor-pointer">
              <input
                type="checkbox"
                checked={haltEmailsOnCap}
                onChange={(e) => setHaltEmailsOnCap(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Automatically halt non-critical emails when daily email cap is reached</span>
            </label>

            <button
              type="button"
              disabled={busyAction === 'update_spend_rules'}
              onClick={() =>
                void runAction('update_spend_rules', {
                  dailyEmailCap: Number.parseInt(emailCapInput, 10) || 500,
                  dailyApiCap: Number.parseInt(apiCapInput, 10) || 5000,
                  warningThresholdPct: Number.parseInt(warningPctInput, 10) || 80,
                  haltEmailsOnCap,
                })
              }
              className="tactile-press px-5 py-2.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-extrabold cursor-pointer whitespace-nowrap"
            >
              {busyAction === 'update_spend_rules' ? 'Saving...' : 'Save Spend Guard Rules'}
            </button>
          </div>
        </div>
      </section>

      {/* 3. Background Jobs Queue */}
      <section className="rounded-2xl bg-white text-[#00205B] border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#003087]">
              <Activity className="w-4 h-4 text-[#F2A900]" />
              <span>Async Background Jobs Queue</span>
            </div>
            <h2 className="mt-1 text-lg font-extrabold">
              Retry Queue, Exponential Backoff &amp; Dead-Letter Recovery
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyAction === 'enqueue_weekly_digest'}
              onClick={() => void runAction('enqueue_weekly_digest')}
              className="tactile-press px-4 py-2 rounded-full border border-[#00205B] text-[#00205B] hover:bg-slate-50 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Queue Weekly Digest
            </button>
            <button
              type="button"
              disabled={busyAction === 'run_jobs'}
              onClick={() => void runAction('run_jobs')}
              className="tactile-press inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-extrabold cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{busyAction === 'run_jobs' ? 'Processing...' : 'Process Pending Jobs'}</span>
            </button>
          </div>
        </div>

        {data.jobs.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#00205B]/70">
            Background queue is clear. Certificate completions, weekly digests, and scheduled backups enqueue here automatically.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[#00205B]/70 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 font-bold">Job Type</th>
                  <th className="px-5 py-3 font-bold">Status</th>
                  <th className="px-5 py-3 font-bold">Attempts</th>
                  <th className="px-5 py-3 font-bold">Last Error</th>
                  <th className="px-5 py-3 font-bold">Updated</th>
                  <th className="px-5 py-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-bold">{job.jobType}</td>
                    <td className="px-5 py-3 font-semibold capitalize">
                      <span
                        className={
                          job.status === 'completed'
                            ? 'text-[#16A34A]'
                            : job.status === 'dead_letter'
                              ? 'text-[#DC2626]'
                              : 'text-[#D97706]'
                        }
                      >
                        {job.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono tabular-nums">
                      {job.attempts} / {job.maxAttempts}
                    </td>
                    <td className="px-5 py-3 text-[#00205B]/70 max-w-xs truncate">
                      {job.lastError || '—'}
                    </td>
                    <td className="px-5 py-3 font-mono tabular-nums text-[#00205B]/70">
                      {new Date(job.updatedAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {(job.status === 'dead_letter' || job.status === 'retrying') && (
                        <button
                          type="button"
                          onClick={() => void runAction('retry_job', { jobId: job.id })}
                          className="text-[#003087] font-bold hover:underline cursor-pointer"
                        >
                          Retry Now
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 4. Structured Error Tracker & Inbound Webhook Audit */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white text-[#00205B] border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold">Error Tracking Log</h3>
              <p className="text-xs text-[#00205B]/65">
                {unresolvedErrors.length} unresolved exceptions
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#003087]">
              Sanitized &amp; Correlated
            </span>
          </div>

          {data.errors.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#00205B]/70">
              No server exceptions recorded in this session.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 max-h-80 overflow-y-auto">
              {data.errors.map((err) => (
                <div key={err.id} className="p-4 flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-bold uppercase text-[11px] ${
                          err.resolved
                            ? 'text-[#16A34A]'
                            : err.severity === 'critical'
                              ? 'text-[#DC2626]'
                              : 'text-[#D97706]'
                        }`}
                      >
                        {err.resolved ? 'Resolved' : err.severity}
                      </span>
                      <span className="font-mono text-[11px] text-[#00205B]/60">
                        {err.requestId}
                      </span>
                    </div>
                    <p className="mt-1 font-bold text-[#00205B]">{err.route}</p>
                    <p className="mt-0.5 text-[#00205B]/75 break-words">{err.errorMessage}</p>
                  </div>
                  {!err.resolved && (
                    <button
                      type="button"
                      onClick={() => void runAction('resolve_error', { errorId: err.id })}
                      className="text-[11px] font-bold text-[#003087] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Resolve
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white text-[#00205B] border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Webhook className="w-4 h-4 text-[#003087]" />
              <h3 className="text-base font-extrabold">Verified Webhook Ledger</h3>
            </div>
            <span className="text-xs text-[#00205B]/65">Replay-protected</span>
          </div>

          {data.webhooks.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#00205B]/70">
              No inbound provider webhooks received yet. Signed POSTs to /api/webhooks/notifications appear here.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 max-h-80 overflow-y-auto">
              {data.webhooks.map((wh) => (
                <div key={wh.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-[#00205B]">
                      {wh.provider} · {wh.eventType}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#00205B]/65 truncate">
                      {wh.providerEventId}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`font-bold capitalize ${
                        wh.status === 'processed'
                          ? 'text-[#16A34A]'
                          : wh.status === 'rejected'
                            ? 'text-[#DC2626]'
                            : 'text-[#D97706]'
                      }`}
                    >
                      {wh.status}
                    </span>
                    <p className="font-mono text-[11px] text-[#00205B]/60 tabular-nums">
                      {new Date(wh.receivedAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 5. Backups & Point-in-Time Rollback Manager */}
      <section className="rounded-2xl bg-white text-[#00205B] border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#003087]">
              <HardDrive className="w-4 h-4 text-[#F2A900]" />
              <span>Database Backups &amp; Reversible Rollback</span>
            </div>
            <h2 className="mt-1 text-lg font-extrabold">
              Export JSON Snapshots or Roll Back Safely
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={backupLabel}
              onChange={(e) => setBackupLabel(e.target.value)}
              placeholder="Optional snapshot label..."
              aria-label="Backup snapshot label"
              className="h-10 px-3.5 rounded-xl border border-slate-300 text-xs text-[#00205B] w-56"
            />
            <button
              type="button"
              disabled={busyAction === 'create_backup'}
              onClick={() => void runAction('create_backup', { label: backupLabel })}
              className="tactile-press px-5 py-2.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-extrabold cursor-pointer whitespace-nowrap"
            >
              {busyAction === 'create_backup' ? 'Creating...' : 'Create Backup Snapshot'}
            </button>
          </div>
        </div>

        {data.backups.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#00205B]/70">
            No snapshots created yet. Click &ldquo;Create Backup Snapshot&rdquo; above before running migrations or bulk edits.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[#00205B]/70 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 font-bold">Label</th>
                  <th className="px-5 py-3 font-bold">Schema</th>
                  <th className="px-5 py-3 font-bold">Records</th>
                  <th className="px-5 py-3 font-bold">Created</th>
                  <th className="px-5 py-3 font-bold text-right">Backup &amp; Rollback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.backups.map((bak) => (
                  <tr key={bak.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-bold text-[#00205B]">{bak.label}</td>
                    <td className="px-5 py-3.5 font-mono tabular-nums">v{bak.schemaVersion}</td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-[#00205B]/80">
                      {bak.rowCounts.enrollments} enr · {bak.rowCounts.milestones} mil ·{' '}
                      {bak.rowCounts.certificates} cert
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-[#00205B]/70">
                      {new Date(bak.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => void handleDownloadSnapshot(bak.id)}
                          disabled={busyAction === `download_${bak.id}`}
                          className="inline-flex items-center gap-1 font-bold text-[#003087] hover:underline cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Export JSON</span>
                        </button>

                        {confirmRollbackId === bak.id ? (
                          <span className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busyAction === 'rollback_backup'}
                              onClick={() =>
                                void runAction('rollback_backup', { snapshotId: bak.id })
                              }
                              className="px-2.5 py-1 rounded-md bg-[#DC2626] text-white font-bold cursor-pointer whitespace-nowrap"
                            >
                              Confirm Rollback
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRollbackId(null)}
                              className="text-[#00205B]/70 hover:underline cursor-pointer"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmRollbackId(bak.id)}
                            className="inline-flex items-center gap-1 font-bold text-[#D97706] hover:underline cursor-pointer whitespace-nowrap"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Rollback</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

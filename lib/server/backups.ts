import { randomBytes } from 'node:crypto';
import { createServiceRoleSupabaseClient } from '@/lib/supabase/server';
import { getSpendRules, updateSpendRules, type SpendRules } from './spend-guard';
import { captureServerError } from './error-tracker';

export interface BackupSnapshotRecord {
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
  payload: {
    enrollments: Array<Record<string, unknown>>;
    milestone_progress: Array<Record<string, unknown>>;
    capstone_certificates: Array<Record<string, unknown>>;
    spend_rules?: SpendRules;
  };
  createdAt: string;
}

declare global {
  var __apexBackupSnapshots: BackupSnapshotRecord[] | undefined;
}

function getMemoryBackups(): BackupSnapshotRecord[] {
  if (!globalThis.__apexBackupSnapshots) {
    globalThis.__apexBackupSnapshots = [];
  }
  return globalThis.__apexBackupSnapshots;
}

export async function createBackupSnapshot(params: {
  label: string;
  createdBy: string;
}): Promise<BackupSnapshotRecord> {
  const serviceClient = createServiceRoleSupabaseClient();
  const spendRules = await getSpendRules();

  let enrollments: Array<Record<string, unknown>> = [];
  let milestones: Array<Record<string, unknown>> = [];
  let certificates: Array<Record<string, unknown>> = [];
  let profileCount = 0;

  if (serviceClient) {
    const [profilesRes, enrollmentsRes, milestonesRes, certsRes] = await Promise.all([
      serviceClient.from('profiles').select('id', { count: 'exact', head: true }),
      serviceClient.from('enrollments').select('*').limit(2000),
      serviceClient.from('milestone_progress').select('*').limit(5000),
      serviceClient.from('capstone_certificates').select('*').limit(2000),
    ]);

    profileCount = profilesRes.count ?? 0;
    enrollments = (enrollmentsRes.data ?? []) as Array<Record<string, unknown>>;
    milestones = (milestonesRes.data ?? []) as Array<Record<string, unknown>>;
    certificates = (certsRes.data ?? []) as Array<Record<string, unknown>>;
  }

  const snapshot: BackupSnapshotRecord = {
    id: `bak_${Date.now().toString(36)}_${randomBytes(3).toString('hex')}`,
    label: params.label.trim().slice(0, 160) || `Snapshot ${new Date().toISOString()}`,
    schemaVersion: '0002',
    createdBy: params.createdBy,
    rowCounts: {
      profiles: profileCount,
      enrollments: enrollments.length,
      milestones: milestones.length,
      certificates: certificates.length,
    },
    payload: {
      enrollments,
      milestone_progress: milestones,
      capstone_certificates: certificates,
      spend_rules: spendRules,
    },
    createdAt: new Date().toISOString(),
  };

  if (serviceClient) {
    try {
      const { data } = await serviceClient
        .from('backup_snapshots')
        .insert({
          label: snapshot.label,
          schema_version: snapshot.schemaVersion,
          created_by: snapshot.createdBy,
          row_counts: snapshot.rowCounts,
          snapshot_payload: snapshot.payload,
        })
        .select('id, created_at')
        .maybeSingle();

      if (data?.id) {
        snapshot.id = String(data.id);
        snapshot.createdAt = String(data.created_at);
      }
    } catch (err) {
      await captureServerError({
        route: 'lib/server/backups:createBackupSnapshot',
        severity: 'warn',
        error: err,
        actorHint: params.createdBy,
      });
    }
  }

  const memList = getMemoryBackups();
  memList.unshift(snapshot);
  if (memList.length > 20) memList.length = 20;

  return snapshot;
}

export async function listBackupSnapshots(limit = 15): Promise<
  Array<Omit<BackupSnapshotRecord, 'payload'> & { hasPayload: boolean }>
> {
  const memMapped = getMemoryBackups().map((s) => ({
    id: s.id,
    label: s.label,
    schemaVersion: s.schemaVersion,
    createdBy: s.createdBy,
    rowCounts: s.rowCounts,
    createdAt: s.createdAt,
    hasPayload: true,
  }));

  const serviceClient = createServiceRoleSupabaseClient();
  if (!serviceClient) return memMapped.slice(0, limit);

  try {
    const { data } = await serviceClient
      .from('backup_snapshots')
      .select('id, label, schema_version, created_by, row_counts, created_at')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (!data || data.length === 0) return memMapped.slice(0, limit);

    return data.map((row) => ({
      id: String(row.id),
      label: String(row.label),
      schemaVersion: String(row.schema_version),
      createdBy: String(row.created_by),
      rowCounts: (row.row_counts as BackupSnapshotRecord['rowCounts']) ?? {
        profiles: 0,
        enrollments: 0,
        milestones: 0,
        certificates: 0,
      },
      createdAt: String(row.created_at),
      hasPayload: true,
    }));
  } catch {
    return memMapped.slice(0, limit);
  }
}

export async function getBackupSnapshotById(snapshotId: string): Promise<BackupSnapshotRecord | null> {
  const inMem = getMemoryBackups().find((s) => s.id === snapshotId);
  if (inMem) return inMem;

  const serviceClient = createServiceRoleSupabaseClient();
  if (!serviceClient) return null;

  try {
    const { data } = await serviceClient
      .from('backup_snapshots')
      .select('*')
      .eq('id', snapshotId)
      .maybeSingle();

    if (!data) return null;
    return {
      id: String(data.id),
      label: String(data.label),
      schemaVersion: String(data.schema_version),
      createdBy: String(data.created_by),
      rowCounts: data.row_counts as BackupSnapshotRecord['rowCounts'],
      payload: data.snapshot_payload as BackupSnapshotRecord['payload'],
      createdAt: String(data.created_at),
    };
  } catch {
    return null;
  }
}

export async function rollbackToSnapshot(params: {
  snapshotId: string;
  actorEmail: string;
}): Promise<{
  ok: boolean;
  preRollbackSnapshotId: string;
  restoredCounts: { enrollments: number; milestones: number; certificates: number };
  error?: string;
}> {
  const target = await getBackupSnapshotById(params.snapshotId);
  if (!target) {
    return {
      ok: false,
      preRollbackSnapshotId: '',
      restoredCounts: { enrollments: 0, milestones: 0, certificates: 0 },
      error: 'Backup snapshot not found.',
    };
  }

  // Always capture an automatic safety checkpoint before rolling back state
  const preCheckpoint = await createBackupSnapshot({
    label: `Auto Pre-Rollback Checkpoint (before ${target.label.slice(0, 40)})`,
    createdBy: params.actorEmail,
  });

  if (target.payload.spend_rules) {
    await updateSpendRules(target.payload.spend_rules);
  }

  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      if (target.payload.enrollments.length > 0) {
        await serviceClient
          .from('enrollments')
          .upsert(target.payload.enrollments, { onConflict: 'user_id,course_id' });
      }
      if (target.payload.milestone_progress.length > 0) {
        await serviceClient
          .from('milestone_progress')
          .upsert(target.payload.milestone_progress, { onConflict: 'user_id,course_id,module_id' });
      }
      if (target.payload.capstone_certificates.length > 0) {
        await serviceClient
          .from('capstone_certificates')
          .upsert(target.payload.capstone_certificates, { onConflict: 'user_id,course_id' });
      }
    } catch (err) {
      await captureServerError({
        route: 'lib/server/backups:rollbackToSnapshot',
        severity: 'critical',
        error: err,
        actorHint: params.actorEmail,
        context: { snapshotId: params.snapshotId },
      });
      return {
        ok: false,
        preRollbackSnapshotId: preCheckpoint.id,
        restoredCounts: { enrollments: 0, milestones: 0, certificates: 0 },
        error: 'Database rollback encountered an error; pre-rollback checkpoint preserved.',
      };
    }
  }

  return {
    ok: true,
    preRollbackSnapshotId: preCheckpoint.id,
    restoredCounts: {
      enrollments: target.payload.enrollments.length,
      milestones: target.payload.milestone_progress.length,
      certificates: target.payload.capstone_certificates.length,
    },
  };
}

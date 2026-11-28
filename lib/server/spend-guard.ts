import { createServiceRoleSupabaseClient } from '@/lib/supabase/server';

export type SpendMetric = 'email_sends' | 'api_writes' | 'webhook_events';

export interface SpendRules {
  dailyEmailCap: number;
  dailyApiCap: number;
  warningThresholdPct: number;
  haltEmailsOnCap: boolean;
  updatedAt: string;
}

export interface SpendAlertItem {
  id: string;
  usageDate: string;
  metric: SpendMetric | string;
  level: 'warning' | 'exceeded';
  observedCount: number;
  thresholdCount: number;
  message: string;
  acknowledged: boolean;
  createdAt: string;
}

export interface DailyApiVolumePoint {
  date: string;
  label: string;
  apiWrites: number;
  webhookEvents: number;
  emailSends: number;
  totalApiCalls: number;
  dailyApiCap: number;
  warningThreshold: number;
  utilizationPct: number;
}

export interface SpendStatusReport {
  usageDate: string;
  envDailyApiCap: number;
  counters: Record<SpendMetric, number>;
  rules: SpendRules;
  alerts: SpendAlertItem[];
  emailUtilizationPct: number;
  apiUtilizationPct: number;
  emailCircuitOpen: boolean;
  dailySeries: DailyApiVolumePoint[];
}

declare global {
  var __apexSpendCounters: Record<string, number> | undefined;
  var __apexSpendRules: SpendRules | undefined;
  var __apexSpendAlerts: SpendAlertItem[] | undefined;
}

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getEnvDailyApiCap(): number {
  const envApiCap = Number.parseInt(process.env.DAILY_API_CALL_CAP ?? '', 10);
  return Number.isFinite(envApiCap) && envApiCap >= 10 ? envApiCap : 5000;
}

function getDefaultRules(): SpendRules {
  const envEmailCap = Number.parseInt(process.env.DAILY_EMAIL_SPEND_CAP ?? '', 10);
  return {
    dailyEmailCap: Number.isFinite(envEmailCap) && envEmailCap > 0 ? envEmailCap : 500,
    dailyApiCap: getEnvDailyApiCap(),
    warningThresholdPct: 80,
    haltEmailsOnCap: true,
    updatedAt: new Date().toISOString(),
  };
}

function getMemoryRules(): SpendRules {
  if (!globalThis.__apexSpendRules) {
    globalThis.__apexSpendRules = getDefaultRules();
  }
  return globalThis.__apexSpendRules;
}

function getMemoryCounters(): Record<string, number> {
  if (!globalThis.__apexSpendCounters) {
    globalThis.__apexSpendCounters = {};
  }
  return globalThis.__apexSpendCounters;
}

function getMemoryAlerts(): SpendAlertItem[] {
  if (!globalThis.__apexSpendAlerts) {
    globalThis.__apexSpendAlerts = [];
  }
  return globalThis.__apexSpendAlerts;
}

export async function getSpendRules(): Promise<SpendRules> {
  const mem = getMemoryRules();
  const serviceClient = createServiceRoleSupabaseClient();
  if (!serviceClient) return mem;

  try {
    const { data } = await serviceClient
      .from('spend_alert_rules')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();

    if (data) {
      const synced: SpendRules = {
        dailyEmailCap: Number(data.daily_email_cap),
        dailyApiCap: Number(data.daily_api_cap),
        warningThresholdPct: Number(data.warning_threshold_pct),
        haltEmailsOnCap: Boolean(data.halt_emails_on_cap),
        updatedAt: String(data.updated_at),
      };
      globalThis.__apexSpendRules = synced;
      return synced;
    }
  } catch {
    // Fallback to memory rules
  }
  return mem;
}

export async function updateSpendRules(partial: Partial<SpendRules>): Promise<SpendRules> {
  const current = await getSpendRules();
  const next: SpendRules = {
    dailyEmailCap:
      typeof partial.dailyEmailCap === 'number' && partial.dailyEmailCap >= 1
        ? Math.min(100000, Math.round(partial.dailyEmailCap))
        : current.dailyEmailCap,
    dailyApiCap:
      typeof partial.dailyApiCap === 'number' && partial.dailyApiCap >= 10
        ? Math.min(1000000, Math.round(partial.dailyApiCap))
        : current.dailyApiCap,
    warningThresholdPct:
      typeof partial.warningThresholdPct === 'number' &&
      partial.warningThresholdPct >= 10 &&
      partial.warningThresholdPct <= 99
        ? Math.round(partial.warningThresholdPct)
        : current.warningThresholdPct,
    haltEmailsOnCap:
      typeof partial.haltEmailsOnCap === 'boolean'
        ? partial.haltEmailsOnCap
        : current.haltEmailsOnCap,
    updatedAt: new Date().toISOString(),
  };

  globalThis.__apexSpendRules = next;

  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      await serviceClient.from('spend_alert_rules').upsert(
        {
          id: 'default',
          daily_email_cap: next.dailyEmailCap,
          daily_api_cap: next.dailyApiCap,
          warning_threshold_pct: next.warningThresholdPct,
          halt_emails_on_cap: next.haltEmailsOnCap,
          updated_at: next.updatedAt,
        },
        { onConflict: 'id' }
      );
    } catch {
      // Memory remains updated
    }
  }

  return next;
}

async function emitThresholdAlertIfNeeded(
  usageDate: string,
  metric: SpendMetric,
  observedCount: number,
  cap: number,
  warningPct: number
) {
  const warningAt = Math.max(1, Math.floor((cap * warningPct) / 100));
  const alertsToRaise: Array<{ level: 'warning' | 'exceeded'; threshold: number; message: string }> = [];

  if (observedCount >= cap) {
    alertsToRaise.push({
      level: 'exceeded',
      threshold: cap,
      message: `Daily spend cap reached for ${metric}: ${observedCount}/${cap}.`,
    });
  } else if (observedCount >= warningAt) {
    alertsToRaise.push({
      level: 'warning',
      threshold: warningAt,
      message: `Daily ${metric} usage crossed ${warningPct}% warning threshold (${observedCount}/${cap}).`,
    });
  }

  if (alertsToRaise.length === 0) return;

  const memAlerts = getMemoryAlerts();
  const serviceClient = createServiceRoleSupabaseClient();

  for (const item of alertsToRaise) {
    const alreadyInMem = memAlerts.some(
      (a) => a.usageDate === usageDate && a.metric === metric && a.level === item.level
    );
    if (!alreadyInMem) {
      memAlerts.unshift({
        id: `sp_${Date.now().toString(36)}_${item.level}`,
        usageDate,
        metric,
        level: item.level,
        observedCount,
        thresholdCount: item.threshold,
        message: item.message,
        acknowledged: false,
        createdAt: new Date().toISOString(),
      });
      if (memAlerts.length > 50) memAlerts.length = 50;
    }

    if (serviceClient) {
      try {
        await serviceClient.from('spend_alerts').upsert(
          {
            usage_date: usageDate,
            metric,
            level: item.level,
            observed_count: observedCount,
            threshold_count: item.threshold,
            message: item.message,
          },
          { onConflict: 'usage_date,metric,level' }
        );
      } catch {
        // Memory alert preserved
      }
    }
  }
}

export async function recordSpendAndCheckBudget(
  metric: SpendMetric,
  units = 1
): Promise<{ allowed: boolean; observed: number; cap: number; warningReached: boolean }> {
  const usageDate = getTodayDateKey();
  const rules = await getSpendRules();
  const cap = metric === 'email_sends' ? rules.dailyEmailCap : rules.dailyApiCap;

  const memKey = `${usageDate}:${metric}`;
  const counters = getMemoryCounters();
  const currentMem = counters[memKey] ?? 0;

  // Enforce pre-check for email_sends circuit breaker before incrementing
  if (metric === 'email_sends' && rules.haltEmailsOnCap && currentMem >= cap) {
    await emitThresholdAlertIfNeeded(usageDate, metric, currentMem, cap, rules.warningThresholdPct);
    return { allowed: false, observed: currentMem, cap, warningReached: true };
  }

  let observed = currentMem + units;
  counters[memKey] = observed;

  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const { data: row } = await serviceClient
        .from('spend_usage_counters')
        .select('count')
        .eq('usage_date', usageDate)
        .eq('metric', metric)
        .maybeSingle();

      const currentDb = Number(row?.count ?? 0);
      if (metric === 'email_sends' && rules.haltEmailsOnCap && currentDb >= cap) {
        counters[memKey] = currentDb;
        await emitThresholdAlertIfNeeded(usageDate, metric, currentDb, cap, rules.warningThresholdPct);
        return { allowed: false, observed: currentDb, cap, warningReached: true };
      }

      observed = currentDb + units;
      counters[memKey] = observed;

      await serviceClient.from('spend_usage_counters').upsert(
        {
          usage_date: usageDate,
          metric,
          count: observed,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'usage_date,metric' }
      );
    } catch {
      // Fallback to memory count
    }
  }

  await emitThresholdAlertIfNeeded(usageDate, metric, observed, cap, rules.warningThresholdPct);
  const warningAt = Math.floor((cap * rules.warningThresholdPct) / 100);
  return {
    allowed: !(metric === 'email_sends' && rules.haltEmailsOnCap && observed > cap),
    observed,
    cap,
    warningReached: observed >= warningAt,
  };
}

function buildRecentDateKeys(days: number): string[] {
  const keys: string[] = [];
  const today = new Date();
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - offset));
    keys.push(d.toISOString().slice(0, 10));
  }
  return keys;
}

function formatDateAxisLabel(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export async function getSpendStatusReport(historyDays = 14): Promise<SpendStatusReport> {
  const clampedDays = Math.min(30, Math.max(7, Math.round(historyDays)));
  const dateKeys = buildRecentDateKeys(clampedDays);
  const startDateKey = dateKeys[0];
  const usageDate = dateKeys[dateKeys.length - 1];
  const rules = await getSpendRules();
  const memCounters = getMemoryCounters();

  const dailyMap = new Map<string, Record<SpendMetric, number>>();
  for (const key of dateKeys) {
    dailyMap.set(key, {
      email_sends: memCounters[`${key}:email_sends`] ?? 0,
      api_writes: memCounters[`${key}:api_writes`] ?? 0,
      webhook_events: memCounters[`${key}:webhook_events`] ?? 0,
    });
  }

  let alerts = [...getMemoryAlerts()];
  const serviceClient = createServiceRoleSupabaseClient();

  if (serviceClient) {
    try {
      const [{ data: counterRows }, { data: alertRows }] = await Promise.all([
        serviceClient
          .from('spend_usage_counters')
          .select('usage_date, metric, count')
          .gte('usage_date', startDateKey)
          .lte('usage_date', usageDate),
        serviceClient
          .from('spend_alerts')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(20),
      ]);

      for (const r of counterRows ?? []) {
        const rowDate = String(r.usage_date ?? '').slice(0, 10);
        const m = r.metric as SpendMetric;
        const bucket = dailyMap.get(rowDate);
        if (bucket && m in bucket) {
          bucket[m] = Math.max(bucket[m], Number(r.count ?? 0));
        }
      }

      if (alertRows && alertRows.length > 0) {
        alerts = alertRows.map((a) => ({
          id: String(a.id),
          usageDate: String(a.usage_date),
          metric: String(a.metric),
          level: a.level as 'warning' | 'exceeded',
          observedCount: Number(a.observed_count),
          thresholdCount: Number(a.threshold_count),
          message: String(a.message),
          acknowledged: Boolean(a.acknowledged),
          createdAt: String(a.created_at),
        }));
      }
    } catch {
      // Keep memory snapshot
    }
  }

  const counters = dailyMap.get(usageDate) ?? {
    email_sends: 0,
    api_writes: 0,
    webhook_events: 0,
  };

  const warningThreshold = Math.max(
    1,
    Math.floor((rules.dailyApiCap * rules.warningThresholdPct) / 100)
  );

  const dailySeries: DailyApiVolumePoint[] = dateKeys.map((date) => {
    const bucket = dailyMap.get(date) ?? {
      email_sends: 0,
      api_writes: 0,
      webhook_events: 0,
    };
    const totalApiCalls = bucket.api_writes + bucket.webhook_events;
    return {
      date,
      label: formatDateAxisLabel(date),
      apiWrites: bucket.api_writes,
      webhookEvents: bucket.webhook_events,
      emailSends: bucket.email_sends,
      totalApiCalls,
      dailyApiCap: rules.dailyApiCap,
      warningThreshold,
      utilizationPct: Math.round((totalApiCalls / Math.max(1, rules.dailyApiCap)) * 100),
    };
  });

  const emailUtilizationPct = Math.min(
    100,
    Math.round((counters.email_sends / Math.max(1, rules.dailyEmailCap)) * 100)
  );
  const apiUtilizationPct = Math.min(
    100,
    Math.round(
      ((counters.api_writes + counters.webhook_events) / Math.max(1, rules.dailyApiCap)) * 100
    )
  );

  return {
    usageDate,
    envDailyApiCap: getEnvDailyApiCap(),
    counters,
    rules,
    alerts,
    emailUtilizationPct,
    apiUtilizationPct,
    emailCircuitOpen: rules.haltEmailsOnCap && counters.email_sends >= rules.dailyEmailCap,
    dailySeries,
  };
}

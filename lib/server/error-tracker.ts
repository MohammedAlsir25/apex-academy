import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createServiceRoleSupabaseClient } from '@/lib/supabase/server';

export type ErrorSeverity = 'warn' | 'error' | 'critical';

export interface TrackedErrorEntry {
  id: string;
  requestId: string;
  route: string;
  severity: ErrorSeverity;
  errorMessage: string;
  actorHint: string | null;
  context: Record<string, unknown>;
  resolved: boolean;
  resolvedAt: string | null;
  createdAt: string;
}

declare global {
  var __apexTrackedErrors: TrackedErrorEntry[] | undefined;
}

function getMemoryErrors(): TrackedErrorEntry[] {
  if (!globalThis.__apexTrackedErrors) {
    globalThis.__apexTrackedErrors = [];
  }
  return globalThis.__apexTrackedErrors;
}

function redactSensitiveText(raw: string): string {
  return raw
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, '$1[REDACTED]')
    .replace(/\b(sk-|re_|pk_|AIza|ghp_|sb_)[A-Za-z0-9_-]{6,}\b/g, '[REDACTED_SECRET]')
    .replace(/([A-Za-z0-9._%+-]{2})[A-Za-z0-9._%+-]*(@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g, '$1***$2')
    .slice(0, 400);
}

export function generateCorrelationId(): string {
  return `req_${Date.now().toString(36)}_${randomBytes(4).toString('hex')}`;
}

function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message || error.name || 'Unexpected server exception';
  }
  if (typeof error === 'string') {
    return error;
  }
  if (error && typeof error === 'object') {
    const obj = error as Record<string, unknown>;
    const msg = typeof obj.message === 'string' ? obj.message : '';
    const code = typeof obj.code === 'string' ? obj.code : '';
    if (msg && code) return `[${code}] ${msg}`;
    if (msg) return msg;
    if (typeof obj.error_description === 'string') return obj.error_description;
    if (typeof obj.error === 'string') return obj.error;
  }
  return 'Unexpected server exception';
}

export async function captureServerError(params: {
  route: string;
  severity?: ErrorSeverity;
  error: unknown;
  actorHint?: string | null;
  context?: Record<string, unknown>;
  requestId?: string;
}): Promise<TrackedErrorEntry> {
  const requestId = params.requestId ?? generateCorrelationId();
  const severity: ErrorSeverity = params.severity ?? 'error';
  const rawMessage = extractErrorMessage(params.error);
  const sanitizedMessage = redactSensitiveText(rawMessage);
  const sanitizedActor = params.actorHint ? redactSensitiveText(params.actorHint).slice(0, 120) : null;

  const entry: TrackedErrorEntry = {
    id: `err_${randomBytes(6).toString('hex')}`,
    requestId,
    route: params.route.slice(0, 140),
    severity,
    errorMessage: sanitizedMessage,
    actorHint: sanitizedActor,
    context: params.context ?? {},
    resolved: false,
    resolvedAt: null,
    createdAt: new Date().toISOString(),
  };

  const list = getMemoryErrors();
  list.unshift(entry);
  if (list.length > 100) {
    list.length = 100;
  }

  // Emit structured JSON log to stdout/stderr for container/Vercel log drains
  const logPayload = JSON.stringify({
    level: severity,
    requestId,
    route: entry.route,
    message: sanitizedMessage,
    timestamp: entry.createdAt,
  });
  if (severity === 'warn') {
    console.warn(logPayload);
  } else {
    console.error(logPayload);
  }

  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const { data } = await serviceClient
        .from('system_error_logs')
        .insert({
          request_id: requestId,
          route: entry.route,
          severity,
          error_message: sanitizedMessage,
          actor_hint: sanitizedActor,
          context: entry.context,
          resolved: false,
        })
        .select('id, created_at')
        .maybeSingle();

      if (data?.id) {
        entry.id = String(data.id);
        entry.createdAt = String(data.created_at);
      }
    } catch {
      // Keep bounded in-memory log when DB table is unavailable
    }
  }

  return entry;
}

export async function listTrackedErrors(limit = 40): Promise<TrackedErrorEntry[]> {
  const memoryList = [...getMemoryErrors()].slice(0, limit);
  const serviceClient = createServiceRoleSupabaseClient();
  if (!serviceClient) return memoryList;

  try {
    const { data } = await serviceClient
      .from('system_error_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (!data || data.length === 0) return memoryList;

    const mapped: TrackedErrorEntry[] = data.map((row) => ({
      id: String(row.id),
      requestId: String(row.request_id),
      route: String(row.route),
      severity: row.severity as ErrorSeverity,
      errorMessage: String(row.error_message),
      actorHint: row.actor_hint ? String(row.actor_hint) : null,
      context: (row.context as Record<string, unknown>) ?? {},
      resolved: Boolean(row.resolved),
      resolvedAt: row.resolved_at ? String(row.resolved_at) : null,
      createdAt: String(row.created_at),
    }));

    const seenReq = new Set(mapped.map((m) => m.requestId));
    return [...mapped, ...memoryList.filter((m) => !seenReq.has(m.requestId))].slice(0, limit);
  } catch {
    return memoryList;
  }
}

const SAFE_RECORD_ID_PATTERN = /^[a-zA-Z0-9_-]{4,80}$/;

export async function resolveTrackedError(id: string): Promise<boolean> {
  const cleanId = id.trim();
  if (!SAFE_RECORD_ID_PATTERN.test(cleanId)) {
    return false;
  }

  const now = new Date().toISOString();
  let updated = false;

  for (const item of getMemoryErrors()) {
    if (item.id === cleanId || item.requestId === cleanId) {
      item.resolved = true;
      item.resolvedAt = now;
      updated = true;
    }
  }

  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const { error } = await serviceClient
        .from('system_error_logs')
        .update({ resolved: true, resolved_at: now })
        .or(`id.eq.${cleanId},request_id.eq.${cleanId}`);
      if (!error) updated = true;
    } catch {
      // Ignore if DB unavailable
    }
  }

  return updated;
}

export async function createSafeErrorResponse(params: {
  route: string;
  error: unknown;
  publicMessage: string;
  status?: number;
  severity?: ErrorSeverity;
  actorHint?: string | null;
}) {
  const tracked = await captureServerError({
    route: params.route,
    error: params.error,
    severity: params.severity ?? 'error',
    actorHint: params.actorHint,
  });

  return NextResponse.json(
    {
      error: params.publicMessage,
      requestId: tracked.requestId,
    },
    { status: params.status ?? 500, headers: { 'Cache-Control': 'no-store' } }
  );
}

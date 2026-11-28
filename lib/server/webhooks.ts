import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { createServiceRoleSupabaseClient } from '@/lib/supabase/server';

export interface WebhookEventRecord {
  id: string;
  provider: string;
  providerEventId: string;
  eventType: string;
  signatureValid: boolean;
  status: 'processed' | 'ignored' | 'rejected';
  payloadSummary: Record<string, unknown>;
  receivedAt: string;
}

declare global {
  var __apexWebhookEvents: WebhookEventRecord[] | undefined;
}

function getMemoryWebhooks(): WebhookEventRecord[] {
  if (!globalThis.__apexWebhookEvents) {
    globalThis.__apexWebhookEvents = [];
  }
  return globalThis.__apexWebhookEvents;
}

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Fail-closed webhook authentication supporting:
 * 1) HMAC-SHA256 signature (`x-webhook-signature` over `${timestamp}.${rawBody}`) with 5-min replay window
 * 2) Constant-time shared header secret (`x-webhook-secret`)
 */
export function verifyWebhookAuthenticity(params: {
  rawBody: string;
  secretHeader: string | null;
  signatureHeader: string | null;
  timestampHeader: string | null;
}): { ok: boolean; reason?: string } {
  const configuredSecret = process.env.NOTIFICATION_WEBHOOK_SECRET?.trim() ?? '';
  if (configuredSecret.length < 8) {
    return {
      ok: false,
      reason: 'NOTIFICATION_WEBHOOK_SECRET is not configured on the server (fail-closed).',
    };
  }

  // Prefer HMAC signature + timestamp replay check when provided
  if (params.signatureHeader) {
    const tsRaw = params.timestampHeader?.trim() ?? '';
    const tsSec = Number.parseInt(tsRaw, 10);
    const nowSec = Math.floor(Date.now() / 1000);
    if (!Number.isFinite(tsSec) || Math.abs(nowSec - tsSec) > 300) {
      return { ok: false, reason: 'Webhook timestamp missing or outside 5-minute replay window.' };
    }

    const expectedSig = createHmac('sha256', configuredSecret)
      .update(`${tsSec}.${params.rawBody}`)
      .digest('hex');

    const providedSig = params.signatureHeader.replace(/^sha256=/i, '').trim();
    if (!constantTimeEquals(providedSig, expectedSig)) {
      return { ok: false, reason: 'Invalid HMAC webhook signature.' };
    }
    return { ok: true };
  }

  if (params.secretHeader && constantTimeEquals(params.secretHeader.trim(), configuredSecret)) {
    return { ok: true };
  }

  return { ok: false, reason: 'Missing or invalid webhook credentials.' };
}

export async function claimAndRecordWebhookEvent(params: {
  provider: string;
  providerEventId: string;
  eventType: string;
  signatureValid: boolean;
  status: 'processed' | 'ignored' | 'rejected';
  payloadSummary: Record<string, unknown>;
}): Promise<{ duplicate: boolean; record: WebhookEventRecord }> {
  const mem = getMemoryWebhooks();
  const existingMem = mem.find((e) => e.providerEventId === params.providerEventId);
  if (existingMem && params.status !== 'rejected') {
    return { duplicate: true, record: existingMem };
  }

  const record: WebhookEventRecord = {
    id: `wh_${Date.now().toString(36)}_${randomBytes(3).toString('hex')}`,
    provider: params.provider,
    providerEventId: params.providerEventId,
    eventType: params.eventType,
    signatureValid: params.signatureValid,
    status: params.status,
    payloadSummary: params.payloadSummary,
    receivedAt: new Date().toISOString(),
  };

  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const { data: inserted, error } = await serviceClient
        .from('webhook_events')
        .insert({
          provider: record.provider,
          provider_event_id: record.providerEventId,
          event_type: record.eventType,
          signature_valid: record.signatureValid,
          status: record.status,
          payload_summary: record.payloadSummary,
        })
        .select('id, received_at')
        .maybeSingle();

      if (error?.code === '23505') {
        return { duplicate: true, record };
      }
      if (inserted?.id) {
        record.id = String(inserted.id);
        record.receivedAt = String(inserted.received_at);
      }
    } catch {
      // Fallback to memory store
    }
  }

  mem.unshift(record);
  if (mem.length > 60) mem.length = 60;
  return { duplicate: false, record };
}

export async function listWebhookEvents(limit = 25): Promise<WebhookEventRecord[]> {
  const mem = [...getMemoryWebhooks()].slice(0, limit);
  const serviceClient = createServiceRoleSupabaseClient();
  if (!serviceClient) return mem;

  try {
    const { data } = await serviceClient
      .from('webhook_events')
      .select('*')
      .order('received_at', { ascending: false })
      .limit(limit);

    if (!data || data.length === 0) return mem;

    return data.map((row) => ({
      id: String(row.id),
      provider: String(row.provider),
      providerEventId: String(row.provider_event_id),
      eventType: String(row.event_type),
      signatureValid: Boolean(row.signature_valid),
      status: row.status as WebhookEventRecord['status'],
      payloadSummary: (row.payload_summary as Record<string, unknown>) ?? {},
      receivedAt: String(row.received_at),
    }));
  } catch {
    return mem;
  }
}

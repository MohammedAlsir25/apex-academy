import { type NextRequest } from 'next/server';
import { createServiceRoleSupabaseClient } from '@/lib/supabase/server';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { captureServerError, createSafeErrorResponse } from '@/lib/server/error-tracker';
import { recordSpendAndCheckBudget } from '@/lib/server/spend-guard';
import { claimAndRecordWebhookEvent, verifyWebhookAuthenticity } from '@/lib/server/webhooks';

export async function POST(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'webhooks_notifications',
    limit: 120,
    windowMs: 60_000,
    enforceOriginOnMutation: false,
  });
  if (blockedResponse) return blockedResponse;

  let rawBody = '';
  try {
    rawBody = await request.text();
  } catch {
    return jsonWithCors(request, { error: 'Failed to read webhook body.' }, { status: 400 });
  }

  if (rawBody.length > 100_000) {
    return jsonWithCors(request, { error: 'Webhook payload too large.' }, { status: 413 });
  }

  const authCheck = verifyWebhookAuthenticity({
    rawBody,
    secretHeader: request.headers.get('x-webhook-secret'),
    signatureHeader: request.headers.get('x-webhook-signature'),
    timestampHeader: request.headers.get('x-webhook-timestamp'),
  });

  if (!authCheck.ok) {
    await claimAndRecordWebhookEvent({
      provider: 'external',
      providerEventId: `rejected_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      eventType: 'auth_failed',
      signatureValid: false,
      status: 'rejected',
      payloadSummary: { reason: authCheck.reason },
    });
    const status = authCheck.reason?.includes('not configured') ? 503 : 401;
    return jsonWithCors(request, { error: authCheck.reason ?? 'Unauthorized webhook.' }, { status });
  }

  let parsed: Record<string, unknown>;
  try {
    const json = JSON.parse(rawBody);
    if (!json || typeof json !== 'object') throw new Error('Invalid object');
    parsed = json as Record<string, unknown>;
  } catch {
    return jsonWithCors(request, { error: 'Invalid JSON webhook payload.' }, { status: 400 });
  }

  const provider =
    typeof parsed.provider === 'string'
      ? parsed.provider.slice(0, 40)
      : parsed.MessageID
        ? 'postmark'
        : 'resend';
  const eventType = String(
    parsed.type ?? parsed.RecordType ?? parsed.eventType ?? 'delivery_update'
  ).slice(0, 80);
  const externalId = String(
    parsed.id ??
      parsed.MessageID ??
      (parsed.data && typeof parsed.data === 'object'
        ? (parsed.data as { email_id?: unknown }).email_id
        : undefined) ??
      `${provider}_${Date.now().toString(36)}`
  ).slice(0, 120);

  const providerEventId = `${provider}:${eventType}:${externalId}`;

  try {
    await recordSpendAndCheckBudget('webhook_events', 1);

    const claimed = await claimAndRecordWebhookEvent({
      provider,
      providerEventId,
      eventType,
      signatureValid: true,
      status: 'processed',
      payloadSummary: { externalId, eventType },
    });

    if (claimed.duplicate) {
      return jsonWithCors(request, { ok: true, deduplicated: true, eventId: providerEventId });
    }

    const serviceClient = createServiceRoleSupabaseClient();
    const isBounce =
      eventType.toLowerCase().includes('bounce') || eventType.toLowerCase().includes('complaint');

    if (serviceClient && externalId) {
      const nextStatus = isBounce
        ? 'bounced'
        : eventType.toLowerCase().includes('fail')
          ? 'failed'
          : 'sent';
      await serviceClient
        .from('email_notifications_log')
        .update({ status: nextStatus })
        .eq('external_message_id', externalId);
    }

    if (isBounce) {
      await captureServerError({
        route: '/api/webhooks/notifications',
        severity: 'warn',
        error: new Error(`Email bounce/complaint received for external message ${externalId}`),
        context: { provider, eventType },
      });
    }

    return jsonWithCors(request, { ok: true, processed: true, eventId: providerEventId });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/webhooks/notifications',
      error: err,
      publicMessage: 'Webhook processing failed.',
    });
  }
}

import { type NextRequest } from 'next/server';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { createSafeErrorResponse } from '@/lib/server/error-tracker';
import { recordSpendAndCheckBudget } from '@/lib/server/spend-guard';
import { claimAndRecordWebhookEvent } from '@/lib/server/webhooks';
import {
  findPaymentOrderByIntentId,
  grantEntitlementForOrder,
  markOrderCanceledOrFailed,
} from '@/lib/server/entitlements';
import {
  fetchZiinaPaymentIntent,
  getZiinaConfigStatus,
  isValidZiinaIntentId,
  verifyZiinaWebhookSignature,
} from '@/lib/server/ziina';
import {
  hashedDedupeKey,
  recordFunnelEvent,
} from '@/lib/server/analytics';

export async function POST(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'webhook_ziina',
    limit: 60,
    windowMs: 60_000,
    enforceOriginOnMutation: false,
  });
  if (blockedResponse) return blockedResponse;

  let rawBody = '';
  try {
    rawBody = await request.text();
  } catch {
    return jsonWithCors(request, { error: 'Unable to read webhook body.' }, { status: 400 });
  }

  if (rawBody.length > 64_000) {
    return jsonWithCors(request, { error: 'Webhook payload too large.' }, { status: 413 });
  }

  const signatureHeader =
    request.headers.get('x-hmac-signature') ??
    request.headers.get('x-ziina-signature') ??
    request.headers.get('x-webhook-signature');

  const authCheck = verifyZiinaWebhookSignature({
    rawBody,
    signatureHeader,
  });

  if (!authCheck.ok) {
    await claimAndRecordWebhookEvent({
      provider: 'ziina',
      providerEventId: `rejected_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      eventType: 'unauthorized_attempt',
      signatureValid: false,
      status: 'rejected',
      payloadSummary: { reason: authCheck.reason ?? 'Unauthorized' },
    });

    const unconfigured = authCheck.reason?.includes('not configured');
    return jsonWithCors(
      request,
      { error: authCheck.reason ?? 'Invalid Ziina webhook signature.' },
      { status: unconfigured ? 503 : 401 }
    );
  }

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return jsonWithCors(request, { error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const eventType =
    typeof parsed.event === 'string' ? parsed.event.slice(0, 80) : 'payment_intent.unknown';
  const dataObj =
    parsed.data && typeof parsed.data === 'object'
      ? (parsed.data as Record<string, unknown>)
      : {};
  const intentId = typeof dataObj.id === 'string' ? dataObj.id.trim() : '';
  const reportedStatus = typeof dataObj.status === 'string' ? dataObj.status : 'unknown';

  const providerEventId = `ziina:${eventType}:${intentId || 'unknown'}:${reportedStatus}`;

  try {
    await recordSpendAndCheckBudget('webhook_events', 1);

    const claim = await claimAndRecordWebhookEvent({
      provider: 'ziina',
      providerEventId,
      eventType,
      signatureValid: true,
      status: 'processed',
      payloadSummary: {
        intentIdPrefix: intentId.slice(0, 12),
        reportedStatus,
      },
    });

    if (claim.duplicate) {
      return jsonWithCors(request, { ok: true, deduplicated: true });
    }

    if (eventType === 'payment_intent.status.updated' && isValidZiinaIntentId(intentId)) {
      const order = await findPaymentOrderByIntentId(intentId);
      if (order) {
        const ziinaStatus = getZiinaConfigStatus();
        let authoritativeStatus = reportedStatus;

        // Re-fetch Payment Intent directly from Ziina API when configured
        if (ziinaStatus.configured) {
          const remote = await fetchZiinaPaymentIntent(intentId);
          if (remote.ok) {
            authoritativeStatus = remote.data.status;
          }
        }

        if (authoritativeStatus === 'completed') {
          await grantEntitlementForOrder(order);
          if (!order.testMode) {
            // Dedupe key shared with /verify so webhook + verify
            // together still count one payment_success per order.
            await recordFunnelEvent({
              event: 'payment_success',
              route: '/checkout/success',
              courseId: order.courseId ?? null,
              plan: order.skuId,
              currency: order.currencyCode,
              dedupeKey: hashedDedupeKey('payment_success', order.id),
            });
          }
        } else if (authoritativeStatus === 'canceled' || authoritativeStatus === 'failed') {
          await markOrderCanceledOrFailed(
            order.id,
            authoritativeStatus === 'canceled' ? 'canceled' : 'failed'
          );
        }
      }
    }

    return jsonWithCors(request, { ok: true, processed: true });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/webhooks/ziina',
      error: err,
      publicMessage: 'Unable to process Ziina webhook event.',
    });
  }
}

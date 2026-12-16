import { type NextRequest } from 'next/server';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { createSafeErrorResponse } from '@/lib/server/error-tracker';
import {
  findPaymentOrderByIntentId,
  grantEntitlementForOrder,
  markOrderCanceledOrFailed,
} from '@/lib/server/entitlements';
import { resolveBillingActor } from '@/lib/server/fallback-auth';
import {
  fetchZiinaPaymentIntent,
  getZiinaConfigStatus,
  isValidZiinaIntentId,
} from '@/lib/server/ziina';
import {
  hashedDedupeKey,
  recordFunnelEvent,
} from '@/lib/server/analytics';

async function recordPaymentSuccess(order: {
  id: string;
  courseId?: string | null;
  skuId: string;
  currencyCode: string;
  testMode: boolean;
}): Promise<void> {
  if (order.testMode) return; // sandbox/test orders are not real payments
  // Same dedupe key as the Ziina webhook: one count per order either way.
  await recordFunnelEvent({
    event: 'payment_success',
    route: '/checkout/success',
    courseId: order.courseId ?? null,
    plan: order.skuId,
    currency: order.currencyCode,
    dedupeKey: hashedDedupeKey('payment_success', order.id),
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonWithCors(request, { error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return jsonWithCors(request, { error: 'Invalid verification payload.' }, { status: 400 });
  }

  const raw = body as Record<string, unknown>;
  const actor = await resolveBillingActor(request, raw.previewUserId);
  if (!actor) {
    return jsonWithCors(request, { error: 'Authentication required.' }, { status: 401 });
  }

  const actorUserId = actor.userId;

  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'ziina_verify',
    limit: 30,
    windowMs: 60_000,
    userId: actorUserId,
  });
  if (blockedResponse) return blockedResponse;

  const paymentIntentId =
    typeof raw.paymentIntentId === 'string' ? raw.paymentIntentId.trim() : '';
  if (!isValidZiinaIntentId(paymentIntentId)) {
    return jsonWithCors(request, { error: 'Invalid Payment Intent ID.' }, { status: 400 });
  }

  try {
    const order = await findPaymentOrderByIntentId(paymentIntentId);
    if (!order) {
      return jsonWithCors(request, { error: 'Payment order not found.' }, { status: 404 });
    }

    if (order.userId !== actorUserId) {
      return jsonWithCors(
        request,
        { error: 'You do not have permission to verify this payment order.' },
        { status: 403 }
      );
    }

    if (order.status === 'completed') {
      const granted = await grantEntitlementForOrder(order);
      await recordPaymentSuccess(order);
      return jsonWithCors(request, {
        ok: true,
        status: 'completed',
        alreadyGranted: granted.alreadyGranted,
        order,
        entitlement: granted.entitlement,
      });
    }

    const ziinaStatus = getZiinaConfigStatus();

    if (ziinaStatus.configured) {
      const remote = await fetchZiinaPaymentIntent(paymentIntentId);
      if (!remote.ok) {
        return jsonWithCors(request, { error: remote.error }, { status: 502 });
      }

      if (remote.data.status === 'completed') {
        const granted = await grantEntitlementForOrder(order);
        await recordPaymentSuccess(order);
        return jsonWithCors(request, {
          ok: true,
          status: 'completed',
          alreadyGranted: granted.alreadyGranted,
          order: { ...order, status: 'completed' },
          entitlement: granted.entitlement,
        });
      }

      if (remote.data.status === 'canceled' || remote.data.status === 'failed') {
        await markOrderCanceledOrFailed(
          order.id,
          remote.data.status === 'canceled' ? 'canceled' : 'failed'
        );
      }

      return jsonWithCors(request, {
        ok: false,
        status: remote.data.status,
        order,
      });
    }

    // Explicit sandbox preview test order confirmation only when Ziina API token is unset & test mode enabled
    if (ziinaStatus.testMode && paymentIntentId.startsWith('test_pi_')) {
      const granted = await grantEntitlementForOrder(order);
      await recordPaymentSuccess(order);
      return jsonWithCors(request, {
        ok: true,
        status: 'completed',
        sandboxPreview: true,
        alreadyGranted: granted.alreadyGranted,
        order: { ...order, status: 'completed' },
        entitlement: granted.entitlement,
      });
    }

    return jsonWithCors(
      request,
      { error: 'Ziina verification is unavailable until ZIINA_API_TOKEN is configured.' },
      { status: 503 }
    );
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/billing/ziina/verify',
      error: err,
      publicMessage: 'Unable to verify payment status right now.',
      actorHint: actorUserId ?? undefined,
    });
  }
}

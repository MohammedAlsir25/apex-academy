import { randomBytes } from 'node:crypto';
import { type NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getCourseById } from '@/lib/curriculum';
import { sanitizeCourseId } from '@/lib/security';
import {
  PRICING_PLANS,
  TRACK_BUNDLES,
  getPlanSubunits,
  isPlanSkuId,
  type BillingCurrency,
} from '@/lib/pricing';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { createSafeErrorResponse } from '@/lib/server/error-tracker';
import { recordSpendAndCheckBudget } from '@/lib/server/spend-guard';
import { createPaymentOrder } from '@/lib/server/entitlements';
import { createZiinaPaymentIntent, getZiinaConfigStatus } from '@/lib/server/ziina';

function sanitizePreviewUserId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (/^preview_[a-zA-Z0-9_-]{3,80}$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  let actorUserId: string | null = null;
  let previewSessionOnly = false;

  if (supabase) {
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData?.user) {
      return jsonWithCors(
        request,
        { error: 'Please sign in or create a free account before checking out.' },
        { status: 401 }
      );
    }
    actorUserId = userData.user.id;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonWithCors(request, { error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return jsonWithCors(request, { error: 'Invalid checkout payload.' }, { status: 400 });
  }

  const raw = body as Record<string, unknown>;

  if (!supabase) {
    actorUserId = sanitizePreviewUserId(raw.previewUserId);
    previewSessionOnly = true;
    if (!actorUserId) {
      return jsonWithCors(
        request,
        { error: 'Please create or sign in to a learner session before checking out.' },
        { status: 401 }
      );
    }
  }

  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'ziina_checkout',
    limit: 20,
    windowMs: 60_000,
    userId: actorUserId,
  });
  if (blockedResponse) return blockedResponse;

  if (!isPlanSkuId(raw.skuId)) {
    return jsonWithCors(request, { error: 'Invalid pricing plan SKU.' }, { status: 400 });
  }

  const plan = PRICING_PLANS[raw.skuId];
  const currency: BillingCurrency = raw.currency === 'USD' ? 'USD' : 'AED';

  let courseId: string | null = null;
  let trackId: string | null = null;

  if (plan.requiresCourse) {
    const cleanCourseId = sanitizeCourseId(
      typeof raw.courseId === 'string' ? raw.courseId : null
    );
    const course = cleanCourseId ? getCourseById(cleanCourseId) : undefined;
    if (!course) {
      return jsonWithCors(
        request,
        { error: 'Please select a valid course for this plan.' },
        { status: 400 }
      );
    }
    courseId = course.id;
  }

  if (plan.requiresTrack) {
    const cleanTrack = typeof raw.trackId === 'string' ? raw.trackId.trim() : '';
    const validBundle = TRACK_BUNDLES.find((b) => b.track === cleanTrack);
    if (!validBundle) {
      return jsonWithCors(
        request,
        { error: 'Please select a valid career track bundle.' },
        { status: 400 }
      );
    }
    trackId = validBundle.track;
  }

  const amountSubunits = getPlanSubunits(plan, currency);
  const origin =
    process.env.APP_URL?.trim().replace(/\/+$/, '') || request.nextUrl.origin;

  const returnCourseParam = courseId ? `&course=${encodeURIComponent(courseId)}` : '';
  const successUrl = `${origin}/checkout/success?id={PAYMENT_INTENT_ID}${returnCourseParam}`;
  const cancelUrl = `${origin}/checkout/cancel?sku=${encodeURIComponent(plan.id)}${returnCourseParam}`;

  try {
    await recordSpendAndCheckBudget('api_writes', 1);
    const ziinaStatus = getZiinaConfigStatus();

    const descriptionParts = [`Apex Academy — ${plan.name}`];
    if (courseId) {
      const c = getCourseById(courseId);
      if (c) descriptionParts.push(`(${c.title})`);
    } else if (trackId) {
      descriptionParts.push(`(${trackId})`);
    }
    const message = descriptionParts.join(' ');

    if (ziinaStatus.configured) {
      const intentRes = await createZiinaPaymentIntent({
        amountSubunits,
        currencyCode: currency,
        message,
        successUrl,
        cancelUrl,
      });

      if (!intentRes.ok) {
        return jsonWithCors(
          request,
          { error: intentRes.error },
          { status: 502 }
        );
      }

      const order = await createPaymentOrder({
        userId: actorUserId!,
        ziinaPaymentIntentId: intentRes.data.id,
        skuId: plan.id,
        courseId,
        trackId,
        currencyCode: currency,
        amountSubunits,
        checkoutUrl: intentRes.data.redirect_url,
        testMode: ziinaStatus.testMode,
        metadata: { message },
      });

      return jsonWithCors(request, {
        ok: true,
        mode: ziinaStatus.testMode ? 'ziina_test' : 'ziina_live',
        orderId: order.id,
        intentId: intentRes.data.id,
        checkoutUrl: intentRes.data.redirect_url,
        currency,
        amountSubunits,
      });
    }

    // Fail closed if live production disables test mode without API token
    if (!ziinaStatus.testMode) {
      return jsonWithCors(
        request,
        { error: 'Ziina Checkout is not configured on this server.' },
        { status: 503 }
      );
    }

    // Preview sandbox mode when ZIINA_API_TOKEN isn't configured yet
    const testIntentId = `test_pi_${Date.now().toString(36)}_${randomBytes(4).toString('hex')}`;
    const previewCheckoutUrl = `${origin}/checkout/success?id=${encodeURIComponent(
      testIntentId
    )}&mode=sandbox_preview${returnCourseParam}`;

    const order = await createPaymentOrder({
      userId: actorUserId!,
      ziinaPaymentIntentId: testIntentId,
      skuId: plan.id,
      courseId,
      trackId,
      currencyCode: currency,
      amountSubunits,
      checkoutUrl: previewCheckoutUrl,
      testMode: true,
      metadata: { message, previewSessionOnly },
    });

    return jsonWithCors(request, {
      ok: true,
      mode: 'sandbox_preview',
      orderId: order.id,
      intentId: testIntentId,
      checkoutUrl: previewCheckoutUrl,
      currency,
      amountSubunits,
    });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/billing/ziina/checkout',
      error: err,
      publicMessage: 'Unable to initiate Ziina checkout right now.',
      actorHint: actorUserId ?? undefined,
    });
  }
}

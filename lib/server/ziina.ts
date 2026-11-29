import { createHmac, timingSafeEqual } from 'node:crypto';
import { isSafeHttpUrl } from '@/lib/security';
import type { BillingCurrency } from '@/lib/pricing';

const ZIINA_API_BASE = 'https://api-v2.ziina.com/api';

export interface ZiinaConfigStatus {
  configured: boolean;
  testMode: boolean;
  webhookConfigured: boolean;
}

export interface ZiinaPaymentIntentResponse {
  id: string;
  status: string;
  redirect_url?: string;
  amount: number;
  currency_code: string;
}

export function getZiinaConfigStatus(): ZiinaConfigStatus {
  const token = process.env.ZIINA_API_TOKEN?.trim() ?? '';
  const webhookSecret = process.env.ZIINA_WEBHOOK_SECRET?.trim() ?? '';
  const testMode = process.env.ZIINA_TEST_MODE?.trim().toLowerCase() !== 'false';
  return {
    configured: token.length >= 12,
    testMode,
    webhookConfigured: webhookSecret.length >= 8,
  };
}

export function isValidZiinaIntentId(value: string): boolean {
  return /^[a-zA-Z0-9_-]{6,120}$/.test(value.trim());
}

export async function createZiinaPaymentIntent(params: {
  amountSubunits: number;
  currencyCode: BillingCurrency;
  message: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ ok: true; data: ZiinaPaymentIntentResponse } | { ok: false; error: string }> {
  const token = process.env.ZIINA_API_TOKEN?.trim() ?? '';
  const testMode = process.env.ZIINA_TEST_MODE?.trim().toLowerCase() !== 'false';
  if (token.length < 12) {
    return { ok: false, error: 'ZIINA_API_TOKEN is not configured.' };
  }

  const response = await fetch(`${ZIINA_API_BASE}/payment_intent`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(params.amountSubunits),
      currency_code: params.currencyCode,
      message: params.message.slice(0, 200),
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      test: testMode,
    }),
    cache: 'no-store',
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    return {
      ok: false,
      error: `Ziina API rejected Payment Intent creation (${response.status}): ${errText.slice(0, 160)}`,
    };
  }

  const data = (await response.json()) as Partial<ZiinaPaymentIntentResponse>;
  if (!data.id || !data.redirect_url || !isSafeHttpUrl(data.redirect_url)) {
    return {
      ok: false,
      error: 'Ziina API returned an incomplete or unsafe Payment Intent response.',
    };
  }

  return {
    ok: true,
    data: {
      id: String(data.id),
      status: String(data.status ?? 'requires_payment_instrument'),
      redirect_url: data.redirect_url,
      amount: Number(data.amount ?? params.amountSubunits),
      currency_code: String(data.currency_code ?? params.currencyCode),
    },
  };
}

export async function fetchZiinaPaymentIntent(
  intentId: string
): Promise<{ ok: true; data: ZiinaPaymentIntentResponse } | { ok: false; error: string }> {
  const token = process.env.ZIINA_API_TOKEN?.trim() ?? '';
  if (token.length < 12) {
    return { ok: false, error: 'ZIINA_API_TOKEN is not configured.' };
  }
  if (!isValidZiinaIntentId(intentId)) {
    return { ok: false, error: 'Invalid Payment Intent ID format.' };
  }

  const response = await fetch(
    `${ZIINA_API_BASE}/payment_intent/${encodeURIComponent(intentId.trim())}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    }
  );

  if (!response.ok) {
    return {
      ok: false,
      error: `Unable to verify Ziina Payment Intent (${response.status}).`,
    };
  }

  const data = (await response.json()) as Partial<ZiinaPaymentIntentResponse>;
  if (!data.id) {
    return { ok: false, error: 'Ziina Payment Intent response missing ID.' };
  }

  return {
    ok: true,
    data: {
      id: String(data.id),
      status: String(data.status ?? 'unknown'),
      redirect_url: data.redirect_url,
      amount: Number(data.amount ?? 0),
      currency_code: String(data.currency_code ?? 'AED'),
    },
  };
}

export function verifyZiinaWebhookSignature(params: {
  rawBody: string;
  signatureHeader: string | null;
}): { ok: boolean; reason?: string } {
  const secret = process.env.ZIINA_WEBHOOK_SECRET?.trim() ?? '';
  if (secret.length < 8) {
    return {
      ok: false,
      reason: 'ZIINA_WEBHOOK_SECRET is not configured on the server.',
    };
  }

  const provided = params.signatureHeader?.replace(/^sha256=/i, '').trim() ?? '';
  if (!provided) {
    return { ok: false, reason: 'Missing Ziina HMAC signature header.' };
  }

  const expected = createHmac('sha256', secret).update(params.rawBody).digest('hex');
  const bufProvided = Buffer.from(provided, 'utf8');
  const bufExpected = Buffer.from(expected, 'utf8');
  if (bufProvided.length !== bufExpected.length) {
    return { ok: false, reason: 'Invalid Ziina webhook signature.' };
  }

  if (!timingSafeEqual(bufProvided, bufExpected)) {
    return { ok: false, reason: 'Invalid Ziina webhook signature.' };
  }

  return { ok: true };
}

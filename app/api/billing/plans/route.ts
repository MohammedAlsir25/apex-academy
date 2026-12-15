import { type NextRequest } from 'next/server';
import { PRICING_PLANS, TRACK_BUNDLES } from '@/lib/pricing';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { getZiinaConfigStatus } from '@/lib/server/ziina';

export async function GET(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'billing_plans',
    limit: 60,
    windowMs: 60_000,
  });
  if (blockedResponse) return blockedResponse;

  return jsonWithCors(request, {
    plans: Object.values(PRICING_PLANS).filter((plan) => plan.publiclyAvailable !== false),
    trackBundles: TRACK_BUNDLES,
    ziina: getZiinaConfigStatus(),
  });
}

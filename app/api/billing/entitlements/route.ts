import { type NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { listUserEntitlementsAndOrders } from '@/lib/server/entitlements';
import { getZiinaConfigStatus } from '@/lib/server/ziina';

function sanitizePreviewUserId(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (/^preview_[a-zA-Z0-9_-]{3,80}$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export async function GET(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'billing_entitlements',
    limit: 60,
    windowMs: 60_000,
  });
  if (blockedResponse) return blockedResponse;

  const supabase = await createServerSupabaseClient();
  const ziina = getZiinaConfigStatus();

  if (supabase) {
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    const user = userData?.user;
    if (userErr || !user) {
      return jsonWithCors(request, {
        authenticated: false,
        entitlements: [],
        orders: [],
        ziina,
      });
    }

    const result = await listUserEntitlementsAndOrders(user.id);
    return jsonWithCors(request, {
      authenticated: true,
      userId: user.id,
      entitlements: result.entitlements,
      orders: result.orders,
      ziina,
    });
  }

  // Local preview mode fallback when Supabase is unconfigured
  const previewUserId = sanitizePreviewUserId(
    request.nextUrl.searchParams.get('previewUserId')
  );
  if (!previewUserId) {
    return jsonWithCors(request, {
      authenticated: false,
      entitlements: [],
      orders: [],
      ziina,
    });
  }

  const result = await listUserEntitlementsAndOrders(previewUserId);
  return jsonWithCors(request, {
    authenticated: true,
    userId: previewUserId,
    previewMode: true,
    entitlements: result.entitlements,
    orders: result.orders,
    ziina,
  });
}

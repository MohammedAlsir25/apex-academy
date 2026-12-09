import { randomUUID } from 'node:crypto';
import { createServiceRoleSupabaseClient } from '@/lib/supabase/server';
import {
  APEX_PLUS_TRIAL_DAYS,
  PRICING_PLANS,
  TRIAL_SOURCE_ORDER_ID,
  type BillingCurrency,
  type EntitlementGrant,
  type GrantType,
  type PaymentOrderSummary,
  type PlanSkuId,
} from '@/lib/pricing';

export interface StoredPaymentOrder extends PaymentOrderSummary {
  userId: string;
  checkoutUrl?: string | null;
  metadata?: Record<string, unknown>;
}

export interface StoredB2BLead {
  id: string;
  userId?: string | null;
  companyName: string;
  contactEmail: string;
  planInterest: 'team_seats' | 'employer_verification' | 'enterprise_bundle';
  teamSize: number;
  notes?: string;
  createdAt: string;
}

declare global {
  var __apexPaymentOrders: StoredPaymentOrder[] | undefined;
  var __apexEntitlements: Array<EntitlementGrant & { userId: string }> | undefined;
  var __apexB2BLeads: StoredB2BLead[] | undefined;
}

function getMemoryOrders(): StoredPaymentOrder[] {
  if (!globalThis.__apexPaymentOrders) {
    globalThis.__apexPaymentOrders = [];
  }
  return globalThis.__apexPaymentOrders;
}

function getMemoryEntitlements(): Array<EntitlementGrant & { userId: string }> {
  if (!globalThis.__apexEntitlements) {
    globalThis.__apexEntitlements = [];
  }
  return globalThis.__apexEntitlements;
}

function getMemoryLeads(): StoredB2BLead[] {
  if (!globalThis.__apexB2BLeads) {
    globalThis.__apexB2BLeads = [];
  }
  return globalThis.__apexB2BLeads;
}

function computeExpiryIso(skuId: PlanSkuId): string | null {
  const now = Date.now();
  if (skuId === 'pro_monthly') {
    return new Date(now + 31 * 24 * 60 * 60 * 1000).toISOString();
  }
  if (skuId === 'pro_annual' || skuId === 'team_5_seats' || skuId === 'employer_verify') {
    return new Date(now + 366 * 24 * 60 * 60 * 1000).toISOString();
  }
  return null;
}

function mapDbOrder(row: Record<string, unknown>): StoredPaymentOrder {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    ziinaPaymentIntentId: String(row.ziina_payment_intent_id ?? ''),
    skuId: String(row.sku_id) as PlanSkuId,
    courseId: row.course_id ? String(row.course_id) : null,
    trackId: row.track_id ? String(row.track_id) : null,
    currencyCode: (String(row.currency_code ?? 'AED') as BillingCurrency),
    amountSubunits: Number(row.amount_subunits ?? 0),
    status: String(row.status ?? 'pending') as StoredPaymentOrder['status'],
    checkoutUrl: row.checkout_url ? String(row.checkout_url) : null,
    testMode: Boolean(row.test_mode ?? true),
    metadata:
      row.metadata && typeof row.metadata === 'object'
        ? (row.metadata as Record<string, unknown>)
        : {},
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapDbEntitlement(row: Record<string, unknown>): EntitlementGrant & { userId: string } {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    grantType: String(row.grant_type) as GrantType,
    courseId: row.course_id ? String(row.course_id) : null,
    trackId: row.track_id ? String(row.track_id) : null,
    sourceOrderId: row.source_order_id ? String(row.source_order_id) : null,
    active: Boolean(row.active),
    expiresAt: row.expires_at ? String(row.expires_at) : null,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function createPaymentOrder(params: {
  userId: string;
  ziinaPaymentIntentId: string;
  skuId: PlanSkuId;
  courseId?: string | null;
  trackId?: string | null;
  currencyCode: BillingCurrency;
  amountSubunits: number;
  checkoutUrl?: string | null;
  testMode: boolean;
  metadata?: Record<string, unknown>;
}): Promise<StoredPaymentOrder> {
  const memOrder: StoredPaymentOrder = {
    id: randomUUID(),
    userId: params.userId,
    ziinaPaymentIntentId: params.ziinaPaymentIntentId,
    skuId: params.skuId,
    courseId: params.courseId ?? null,
    trackId: params.trackId ?? null,
    currencyCode: params.currencyCode,
    amountSubunits: params.amountSubunits,
    status: 'pending',
    checkoutUrl: params.checkoutUrl ?? null,
    testMode: params.testMode,
    metadata: params.metadata ?? {},
    createdAt: new Date().toISOString(),
  };

  const isPreviewActor = params.userId.startsWith('preview_');
  const serviceClient = isPreviewActor ? null : createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const { data, error } = await serviceClient
        .from('payment_orders')
        .insert({
          id: memOrder.id,
          user_id: memOrder.userId,
          ziina_payment_intent_id: memOrder.ziinaPaymentIntentId,
          sku_id: memOrder.skuId,
          course_id: memOrder.courseId,
          track_id: memOrder.trackId,
          currency_code: memOrder.currencyCode,
          amount_subunits: memOrder.amountSubunits,
          status: 'pending',
          checkout_url: memOrder.checkoutUrl,
          test_mode: memOrder.testMode,
          metadata: memOrder.metadata ?? {},
        })
        .select('*')
        .maybeSingle();

      if (!error && data) {
        const mapped = mapDbOrder(data as Record<string, unknown>);
        getMemoryOrders().unshift(mapped);
        return mapped;
      }
    } catch {
      // Fall back gracefully when DB table isn't migrated yet
    }
  }

  const mem = getMemoryOrders();
  mem.unshift(memOrder);
  if (mem.length > 200) mem.length = 200;
  return memOrder;
}

export async function findPaymentOrderByIntentId(
  ziinaPaymentIntentId: string
): Promise<StoredPaymentOrder | null> {
  const memMatch =
    getMemoryOrders().find((o) => o.ziinaPaymentIntentId === ziinaPaymentIntentId) ?? null;
  if (memMatch && ziinaPaymentIntentId.startsWith('test_pi_')) {
    return memMatch;
  }

  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const { data, error } = await serviceClient
        .from('payment_orders')
        .select('*')
        .eq('ziina_payment_intent_id', ziinaPaymentIntentId)
        .maybeSingle();

      if (!error && data) {
        return mapDbOrder(data as Record<string, unknown>);
      }
    } catch {
      // Fallback to memory cache
    }
  }

  return memMatch;
}

export async function markOrderCanceledOrFailed(
  orderId: string,
  status: 'canceled' | 'failed'
): Promise<void> {
  const mem = getMemoryOrders().find((o) => o.id === orderId);
  if (mem && mem.status === 'pending') {
    mem.status = status;
  }

  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      await serviceClient
        .from('payment_orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', orderId)
        .eq('status', 'pending');
    } catch {
      // Safe fallback
    }
  }
}

export async function grantEntitlementForOrder(
  order: StoredPaymentOrder
): Promise<{ alreadyGranted: boolean; entitlement: EntitlementGrant }> {
  const plan = PRICING_PLANS[order.skuId];
  const expiresAt = computeExpiryIso(order.skuId);

  const memOrders = getMemoryOrders();
  const memOrder = memOrders.find((o) => o.id === order.id);
  if (memOrder) {
    memOrder.status = 'completed';
  }

  const memEnts = getMemoryEntitlements();
  const existingMem = memEnts.find(
    (e) => e.userId === order.userId && e.sourceOrderId === order.id && e.active
  );

  const isPreviewActor = order.userId.startsWith('preview_');
  const serviceClient = isPreviewActor ? null : createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      await serviceClient
        .from('payment_orders')
        .update({
          status: 'completed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', order.id);

      const { data: existingDb } = await serviceClient
        .from('user_entitlements')
        .select('*')
        .eq('user_id', order.userId)
        .eq('source_order_id', order.id)
        .eq('active', true)
        .maybeSingle();

      if (existingDb) {
        const mapped = mapDbEntitlement(existingDb as Record<string, unknown>);
        return { alreadyGranted: true, entitlement: mapped };
      }

      const { data: insertedDb, error: insErr } = await serviceClient
        .from('user_entitlements')
        .insert({
          user_id: order.userId,
          grant_type: plan.grantType,
          course_id: order.courseId ?? null,
          track_id: order.trackId ?? null,
          source_order_id: order.id,
          active: true,
          expires_at: expiresAt,
          metadata: {
            skuId: order.skuId,
            ziinaPaymentIntentId: order.ziinaPaymentIntentId,
            testMode: order.testMode,
          },
        })
        .select('*')
        .maybeSingle();

      if (!insErr && insertedDb) {
        const mapped = mapDbEntitlement(insertedDb as Record<string, unknown>);
        if (!existingMem) memEnts.unshift(mapped);
        return { alreadyGranted: false, entitlement: mapped };
      }
    } catch {
      // Fallback to in-memory entitlement grant
    }
  }

  if (existingMem) {
    return { alreadyGranted: true, entitlement: existingMem };
  }

  const grant: EntitlementGrant & { userId: string } = {
    id: randomUUID(),
    userId: order.userId,
    grantType: plan.grantType,
    courseId: order.courseId ?? null,
    trackId: order.trackId ?? null,
    sourceOrderId: order.id,
    active: true,
    expiresAt,
    createdAt: new Date().toISOString(),
  };
  memEnts.unshift(grant);
  return { alreadyGranted: false, entitlement: grant };
}

export async function listUserEntitlementsAndOrders(userId: string): Promise<{
  entitlements: EntitlementGrant[];
  orders: PaymentOrderSummary[];
}> {
  const isPreviewActor = userId.startsWith('preview_');
  const serviceClient = isPreviewActor ? null : createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const [{ data: entRows, error: entErr }, { data: ordRows, error: ordErr }] =
        await Promise.all([
          serviceClient
            .from('user_entitlements')
            .select('*')
            .eq('user_id', userId)
            .eq('active', true)
            .order('created_at', { ascending: false }),
          serviceClient
            .from('payment_orders')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(20),
        ]);

      if (!entErr && !ordErr && entRows && ordRows) {
        return {
          entitlements: entRows.map((r) => mapDbEntitlement(r as Record<string, unknown>)),
          orders: ordRows.map((r) => mapDbOrder(r as Record<string, unknown>)),
        };
      }
    } catch {
      // Fall back to memory cache
    }
  }

  const entitlements = getMemoryEntitlements().filter((e) => e.userId === userId && e.active);
  const orders = getMemoryOrders().filter((o) => o.userId === userId);
  return { entitlements, orders };
}

export async function grantSevenDayTrialForUser(userId: string): Promise<{
  alreadyClaimed: boolean;
  entitlement: EntitlementGrant;
}> {
  const expiresAt = new Date(
    Date.now() + APEX_PLUS_TRIAL_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  const memEnts = getMemoryEntitlements();
  const existingMem = memEnts.find(
    (e) => e.userId === userId && e.sourceOrderId === TRIAL_SOURCE_ORDER_ID
  );

  const isPreviewActor = userId.startsWith('preview_');
  const serviceClient = isPreviewActor ? null : createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const { data: existingDb } = await serviceClient
        .from('user_entitlements')
        .select('*')
        .eq('user_id', userId)
        .eq('source_order_id', TRIAL_SOURCE_ORDER_ID)
        .maybeSingle();

      if (existingDb) {
        return {
          alreadyClaimed: true,
          entitlement: mapDbEntitlement(existingDb as Record<string, unknown>),
        };
      }

      const { data: insertedDb, error: insErr } = await serviceClient
        .from('user_entitlements')
        .insert({
          user_id: userId,
          grant_type: 'pro_subscription',
          course_id: null,
          track_id: null,
          source_order_id: TRIAL_SOURCE_ORDER_ID,
          active: true,
          expires_at: expiresAt,
          metadata: {
            planName: 'Apex Plus 7-Day Free Trial',
            trialDays: APEX_PLUS_TRIAL_DAYS,
          },
        })
        .select('*')
        .maybeSingle();

      if (!insErr && insertedDb) {
        const mapped = mapDbEntitlement(insertedDb as Record<string, unknown>);
        if (!existingMem) memEnts.unshift(mapped);
        return { alreadyClaimed: false, entitlement: mapped };
      }
    } catch {
      // Fallback gracefully to in-memory entitlement store
    }
  }

  if (existingMem) {
    return { alreadyClaimed: true, entitlement: existingMem };
  }

  const trialGrant: EntitlementGrant & { userId: string } = {
    id: randomUUID(),
    userId,
    grantType: 'pro_subscription',
    courseId: null,
    trackId: null,
    sourceOrderId: TRIAL_SOURCE_ORDER_ID,
    active: true,
    expiresAt,
    createdAt: new Date().toISOString(),
  };
  memEnts.unshift(trialGrant);
  return { alreadyClaimed: false, entitlement: trialGrant };
}

export async function saveB2BTeamLead(params: {
  userId?: string | null;
  companyName: string;
  contactEmail: string;
  planInterest: 'team_seats' | 'employer_verification' | 'enterprise_bundle';
  teamSize: number;
  notes?: string;
}): Promise<StoredB2BLead> {
  const lead: StoredB2BLead = {
    id: randomUUID(),
    userId: params.userId ?? null,
    companyName: params.companyName,
    contactEmail: params.contactEmail,
    planInterest: params.planInterest,
    teamSize: params.teamSize,
    notes: params.notes,
    createdAt: new Date().toISOString(),
  };

  const isPreviewActor = Boolean(params.userId?.startsWith('preview_'));
  const serviceClient = isPreviewActor ? null : createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const { data, error } = await serviceClient
        .from('b2b_team_leads')
        .insert({
          id: lead.id,
          user_id: lead.userId,
          company_name: lead.companyName,
          contact_email: lead.contactEmail,
          plan_interest: lead.planInterest,
          team_size: lead.teamSize,
          notes: lead.notes ?? null,
        })
        .select('id, created_at')
        .maybeSingle();

      if (!error && data?.id) {
        lead.id = String(data.id);
        lead.createdAt = String(data.created_at ?? lead.createdAt);
      }
    } catch {
      // Fallback to memory cache
    }
  }

  getMemoryLeads().unshift(lead);
  return lead;
}

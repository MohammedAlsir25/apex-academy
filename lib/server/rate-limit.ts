import type { NextRequest } from 'next/server';
import { createServiceRoleSupabaseClient } from '@/lib/supabase/server';

interface MemoryBucket {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

declare global {
  var __apexRateLimitBuckets: Map<string, MemoryBucket> | undefined;
}

function getMemoryBuckets(): Map<string, MemoryBucket> {
  if (!globalThis.__apexRateLimitBuckets) {
    globalThis.__apexRateLimitBuckets = new Map<string, MemoryBucket>();
  }
  return globalThis.__apexRateLimitBuckets;
}

function pruneMemoryBuckets(now: number) {
  const buckets = getMemoryBuckets();
  if (buckets.size < 500) return;
  for (const [k, v] of buckets.entries()) {
    if (v.resetAt <= now) {
      buckets.delete(k);
    }
  }
}

export function getClientRateLimitKey(
  request: NextRequest,
  scope: string,
  userId?: string | null
): string {
  if (userId) {
    return `${scope}:uid:${userId}`;
  }
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const realIp = request.headers.get('x-real-ip')?.trim();
  const ip = forwarded || realIp || 'local-client';
  return `${scope}:ip:${ip.slice(0, 64)}`;
}

export async function checkRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}): Promise<RateLimitResult> {
  const now = Date.now();
  const { key, limit, windowMs } = params;

  pruneMemoryBuckets(now);
  const buckets = getMemoryBuckets();
  const current = buckets.get(key);

  let nextCount = 1;
  let resetAt = now + windowMs;

  if (current && current.resetAt > now) {
    nextCount = current.count + 1;
    resetAt = current.resetAt;
  }

  buckets.set(key, { count: nextCount, resetAt });

  // Also synchronize bucket state into Supabase PostgreSQL when service role is configured
  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const { data: existing } = await serviceClient
        .from('rate_limit_buckets')
        .select('count, window_reset_at')
        .eq('bucket_key', key)
        .maybeSingle();

      if (existing && new Date(existing.window_reset_at).getTime() > now) {
        const dbReset = new Date(existing.window_reset_at).getTime();
        const dbNext = Math.max(nextCount, Number(existing.count) + 1);
        await serviceClient
          .from('rate_limit_buckets')
          .update({ count: dbNext })
          .eq('bucket_key', key);
        nextCount = dbNext;
        resetAt = dbReset;
        buckets.set(key, { count: nextCount, resetAt });
      } else {
        await serviceClient.from('rate_limit_buckets').upsert(
          {
            bucket_key: key,
            count: nextCount,
            window_reset_at: new Date(resetAt).toISOString(),
          },
          { onConflict: 'bucket_key' }
        );
      }
    } catch {
      // Keep memory bucket authoritative if DB table is not migrated yet
    }
  }

  const allowed = nextCount <= limit;
  const remaining = Math.max(0, limit - nextCount);
  const retryAfterSeconds = allowed ? 0 : Math.max(1, Math.ceil((resetAt - now) / 1000));

  return {
    allowed,
    limit,
    remaining,
    resetAt,
    retryAfterSeconds,
  };
}

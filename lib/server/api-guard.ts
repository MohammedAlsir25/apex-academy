import { NextResponse, type NextRequest } from 'next/server';
import { applyCorsHeaders, rejectDisallowedCorsOrigin } from './cors';
import { checkRateLimit, getClientRateLimitKey } from './rate-limit';

export async function guardApiRoute(
  request: NextRequest,
  options: {
    scope: string;
    limit: number;
    windowMs: number;
    userId?: string | null;
    enforceOriginOnMutation?: boolean;
  }
): Promise<{ blockedResponse: NextResponse | null; remaining: number }> {
  const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method.toUpperCase());

  if (options.enforceOriginOnMutation !== false && isMutation) {
    const corsError = rejectDisallowedCorsOrigin(request);
    if (corsError) {
      return { blockedResponse: corsError, remaining: 0 };
    }
  }

  const key = getClientRateLimitKey(request, options.scope, options.userId);
  const rate = await checkRateLimit({
    key,
    limit: options.limit,
    windowMs: options.windowMs,
  });

  if (!rate.allowed) {
    const res = NextResponse.json(
      {
        error: 'Rate limit exceeded. Please wait before retrying.',
        retryAfterSeconds: rate.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rate.retryAfterSeconds),
          'X-RateLimit-Limit': String(rate.limit),
          'X-RateLimit-Remaining': '0',
          'Cache-Control': 'no-store',
        },
      }
    );
    return {
      blockedResponse: applyCorsHeaders(request, res),
      remaining: 0,
    };
  }

  return {
    blockedResponse: null,
    remaining: rate.remaining,
  };
}

export function jsonWithCors<T>(
  request: NextRequest,
  body: T,
  init?: { status?: number; headers?: Record<string, string> }
): NextResponse {
  const res = NextResponse.json(body, {
    status: init?.status ?? 200,
    headers: {
      'Cache-Control': 'no-store',
      ...(init?.headers ?? {}),
    },
  });
  return applyCorsHeaders(request, res);
}

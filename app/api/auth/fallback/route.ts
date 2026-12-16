import { type NextRequest } from 'next/server';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { handleCorsPreflight } from '@/lib/server/cors';
import {
  authenticateFallbackUser,
  clearFallbackSessionCookie,
  getFallbackSessionFromRequest,
  registerFallbackUser,
  setFallbackSessionCookie,
} from '@/lib/server/fallback-auth';
import {
  hashedDedupeKey,
  recordFunnelEvent,
} from '@/lib/server/analytics';

function hasSameOriginOrCustomHeader(request: NextRequest): boolean {
  const originHeader = request.headers.get('origin');
  const xRequestedWith = request.headers.get('x-requested-with');
  if (xRequestedWith === 'XMLHttpRequest') return true;
  if (!originHeader) return false;
  try {
    const originUrl = new URL(originHeader);
    const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
    const host = (forwardedHost || request.headers.get('host') || '').toLowerCase();
    return Boolean(host) && originUrl.host.toLowerCase() === host;
  } catch {
    return false;
  }
}

export async function OPTIONS(request: NextRequest) {
  return handleCorsPreflight(request);
}

export async function GET(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'fallback_auth_session',
    limit: 60,
    windowMs: 60_000,
  });
  if (blockedResponse) return blockedResponse;

  const user = getFallbackSessionFromRequest(request);
  if (!user) {
    return jsonWithCors(request, {
      authenticated: false,
      user: null,
    });
  }

  return jsonWithCors(request, {
    authenticated: true,
    user,
  });
}

export async function POST(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'fallback_auth_write',
    limit: 20,
    windowMs: 60_000,
  });
  if (blockedResponse) return blockedResponse;

  if (!hasSameOriginOrCustomHeader(request)) {
    return jsonWithCors(
      request,
      { error: 'Cross-site request rejected.' },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonWithCors(request, { error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return jsonWithCors(request, { error: 'Invalid authentication payload.' }, { status: 400 });
  }

  const raw = body as Record<string, unknown>;
  const action = raw.action;
  const email = typeof raw.email === 'string' ? raw.email : '';
  const password = typeof raw.password === 'string' ? raw.password : '';
  const name = typeof raw.fullName === 'string' ? raw.fullName : '';

  if (action === 'signup') {
    const result = registerFallbackUser({ name, email, password });
    if (!result.ok) {
      return jsonWithCors(request, { error: result.error }, { status: result.status });
    }
    await recordFunnelEvent({
      event: 'account_created',
      route: '/signup',
      dedupeKey: hashedDedupeKey('account_created', result.user.userId),
    });
    const response = jsonWithCors(
      request,
      { ok: true, user: result.user },
      { status: 201 }
    );
    setFallbackSessionCookie(response, request, result.user);
    return response;
  }

  if (action === 'signin') {
    const result = authenticateFallbackUser({ email, password });
    if (!result.ok) {
      return jsonWithCors(request, { error: result.error }, { status: result.status });
    }
    const response = jsonWithCors(
      request,
      { ok: true, user: result.user },
      { status: 200 }
    );
    setFallbackSessionCookie(response, request, result.user);
    return response;
  }

  return jsonWithCors(
    request,
    { error: 'Unsupported authentication action.' },
    { status: 400 }
  );
}

export async function DELETE(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'fallback_auth_signout',
    limit: 30,
    windowMs: 60_000,
  });
  if (blockedResponse) return blockedResponse;

  if (!hasSameOriginOrCustomHeader(request)) {
    return jsonWithCors(
      request,
      { error: 'Cross-site request rejected.' },
      { status: 403 }
    );
  }

  const response = jsonWithCors(request, { ok: true });
  clearFallbackSessionCookie(response, request);
  return response;
}

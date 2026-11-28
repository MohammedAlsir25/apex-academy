import { NextResponse, type NextRequest } from 'next/server';

const ALLOWED_METHODS = 'GET, POST, PATCH, PUT, DELETE, OPTIONS';
const ALLOWED_HEADERS =
  'Content-Type, Authorization, X-Requested-With, X-Webhook-Signature, X-Webhook-Timestamp, X-Webhook-Secret';

function normalizeOrigin(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return `${url.protocol}//${url.host}`.toLowerCase();
  } catch {
    return null;
  }
}

export function getAllowedOrigins(request: NextRequest): Set<string> {
  const origins = new Set<string>([
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]);

  const appOrigin = normalizeOrigin(process.env.APP_URL);
  if (appOrigin) origins.add(appOrigin);

  const vercelOrigin = normalizeOrigin(process.env.VERCEL_URL);
  if (vercelOrigin) origins.add(vercelOrigin);

  const extra = process.env.ALLOWED_CORS_ORIGINS ?? '';
  for (const part of extra.split(',')) {
    const parsed = normalizeOrigin(part);
    if (parsed) origins.add(parsed);
  }

  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || request.headers.get('host')?.trim();
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const proto = forwardedProto === 'http' ? 'http' : 'https';
  if (host) {
    const reqOrigin = normalizeOrigin(`${proto}://${host}`);
    if (reqOrigin) origins.add(reqOrigin);
  }

  const nextOrigin = normalizeOrigin(request.nextUrl?.origin);
  if (nextOrigin) origins.add(nextOrigin);

  return origins;
}

export function isOriginAllowed(request: NextRequest, originHeader: string | null): boolean {
  if (!originHeader) return true; // Non-CORS same-origin or server-to-server requests without Origin header
  const normalized = normalizeOrigin(originHeader);
  if (!normalized) return false;
  return getAllowedOrigins(request).has(normalized);
}

export function applyCorsHeaders<T extends NextResponse>(
  request: NextRequest,
  response: T
): T {
  const originHeader = request.headers.get('origin');
  const normalizedOrigin = normalizeOrigin(originHeader);

  if (normalizedOrigin && getAllowedOrigins(request).has(normalizedOrigin)) {
    response.headers.set('Access-Control-Allow-Origin', normalizedOrigin);
    response.headers.set('Access-Control-Allow-Credentials', 'true');
  }

  response.headers.set('Vary', 'Origin');
  response.headers.set('Access-Control-Allow-Methods', ALLOWED_METHODS);
  response.headers.set('Access-Control-Allow-Headers', ALLOWED_HEADERS);
  return response;
}

export function handleCorsPreflight(request: NextRequest): NextResponse {
  const originHeader = request.headers.get('origin');
  if (originHeader && !isOriginAllowed(request, originHeader)) {
    return NextResponse.json(
      { error: 'Origin is not permitted by CORS policy.' },
      { status: 403, headers: { Vary: 'Origin', 'Cache-Control': 'no-store' } }
    );
  }

  const res = new NextResponse(null, { status: 204 });
  res.headers.set('Access-Control-Max-Age', '600');
  return applyCorsHeaders(request, res);
}

/**
 * Enforces strict Origin allowlisting on mutating requests (POST, PUT, PATCH, DELETE)
 * to prevent cross-site request forgery against authenticated endpoints.
 */
export function rejectDisallowedCorsOrigin(request: NextRequest): NextResponse | null {
  const originHeader = request.headers.get('origin');
  if (!originHeader) return null;

  if (!isOriginAllowed(request, originHeader)) {
    return NextResponse.json(
      { error: 'Cross-origin request blocked by CORS security policy.' },
      { status: 403, headers: { Vary: 'Origin', 'Cache-Control': 'no-store' } }
    );
  }
  return null;
}

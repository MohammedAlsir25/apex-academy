import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import {
  applyCorsHeaders,
  handleCorsPreflight,
  rejectDisallowedCorsOrigin,
} from '@/lib/server/cors';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const isConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    supabaseAnonKey.length > 10
);

export async function middleware(request: NextRequest) {
  const isApiRoute = request.nextUrl.pathname.startsWith('/api/');

  // Enforce strict CORS preflight and cross-origin mutation checks on all /api/* routes
  if (isApiRoute) {
    if (request.method === 'OPTIONS') {
      return handleCorsPreflight(request);
    }
    const isWebhook = request.nextUrl.pathname.startsWith('/api/webhooks/');
    const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method.toUpperCase());
    if (isMutation && !isWebhook) {
      const rejected = rejectDisallowedCorsOrigin(request);
      if (rejected) return rejected;
    }
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  if (isConfigured && supabaseUrl && supabaseAnonKey) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    // Refreshes expired auth tokens cleanly on server navigation
    await supabase.auth.getUser();
  }

  // Baseline security headers for dynamic responses
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  if (isApiRoute) {
    applyCorsHeaders(request, response);
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|brand/|src/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

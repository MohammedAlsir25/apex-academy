import { type NextRequest } from 'next/server';
import {
  authenticateAdminPassword,
  claimFirstRunAdmin,
  getAdminSetupStatus,
  verifyAdminRequest,
} from '@/lib/admin-auth';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { createSafeErrorResponse } from '@/lib/server/error-tracker';

export async function GET(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'admin_auth_status',
    limit: 60,
    windowMs: 60_000,
  });
  if (blockedResponse) return blockedResponse;

  try {
    const setup = await getAdminSetupStatus();
    const verified = await verifyAdminRequest(request);

    return jsonWithCors(request, {
      authenticated: verified.authorized,
      email: verified.authorized ? verified.email : null,
      method: verified.authorized ? verified.method : null,
      needsSetup: setup.needsSetup,
      configuredViaEnv: setup.configuredViaEnv,
    });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/admin/auth',
      error: err,
      publicMessage: 'Could not verify admin session status.',
    });
  }
}

export async function POST(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'admin_auth_attempt',
    limit: 10,
    windowMs: 5 * 60_000,
  });
  if (blockedResponse) return blockedResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonWithCors(request, { error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return jsonWithCors(request, { error: 'Invalid request payload.' }, { status: 400 });
  }

  const { action, email, password } = body as {
    action?: unknown;
    email?: unknown;
    password?: unknown;
  };

  if (typeof email !== 'string' || typeof password !== 'string') {
    return jsonWithCors(request, { error: 'Email and password are required.' }, { status: 400 });
  }

  try {
    if (action === 'claim') {
      const result = await claimFirstRunAdmin(email, password);
      if (!result.ok) {
        return jsonWithCors(request, { error: result.error }, { status: result.status });
      }
      return jsonWithCors(
        request,
        { token: result.token, email: result.email },
        { status: 201 }
      );
    }

    if (action === 'login') {
      const result = await authenticateAdminPassword(email, password);
      if (!result.ok) {
        return jsonWithCors(request, { error: result.error }, { status: result.status });
      }
      return jsonWithCors(request, { token: result.token, email: result.email });
    }

    return jsonWithCors(request, { error: 'Unsupported admin auth action.' }, { status: 400 });
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/admin/auth',
      error: err,
      publicMessage: 'Admin authentication service failed.',
    });
  }
}

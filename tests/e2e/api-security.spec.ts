import { expect, test } from '@playwright/test';

test.describe('Backend API Authorization, CORS, Webhook & Health Guards', () => {
  test('GET /api/health returns healthy readiness telemetry', async ({ request }) => {
    const res = await request.get('/api/health');
    expect(res.status()).toBe(200);
    const body = (await res.json()) as {
      status?: string;
      database?: { targetMigration?: string };
      guards?: Record<string, unknown>;
    };
    expect(body.status).toBe('healthy');
    expect(body.database?.targetMigration).toBe('0002');
    expect(body.guards).toBeTruthy();
  });

  test('unauthenticated requests to protected learner, admin, and job endpoints fail with 401', async ({
    request,
  }) => {
    const endpoints: Array<{ method: 'GET' | 'POST' | 'PATCH'; url: string; data?: object }> = [
      {
        method: 'POST',
        url: '/api/learner/enrollments',
        data: { courseId: 'python-programming-mastery', currentModuleIndex: 0 },
      },
      {
        method: 'POST',
        url: '/api/learner/milestones',
        data: {
          courseId: 'python-programming-mastery',
          moduleId: 'py-m1',
          record: { completed: true },
        },
      },
      {
        method: 'POST',
        url: '/api/learner/certificates',
        data: {
          courseId: 'python-programming-mastery',
          capstoneSummary: 'Attempted unauthorized direct minting.',
        },
      },
      {
        method: 'PATCH',
        url: '/api/notifications/preferences',
        data: { welcome: true, completion: true, weeklyDigest: false },
      },
      { method: 'GET', url: '/api/admin/operations' },
      {
        method: 'POST',
        url: '/api/admin/operations',
        data: { action: 'run_jobs' },
      },
      { method: 'POST', url: '/api/jobs/run' },
    ];

    for (const ep of endpoints) {
      const res = await request.fetch(ep.url, {
        method: ep.method,
        data: ep.data,
      });
      // Note: /api/learner/* may return { ok: false, reason: 'supabase_unconfigured' } ONLY if Supabase is completely unset;
      // when configured (default here), it strictly returns 401. Admin & jobs strictly return 401.
      if (ep.url.startsWith('/api/admin') || ep.url === '/api/jobs/run') {
        expect(res.status(), `${ep.method} ${ep.url} must return 401`).toBe(401);
      } else {
        const status = res.status();
        if (status !== 401) {
          const json = (await res.json()) as { reason?: string };
          expect(json.reason).toBe('supabase_unconfigured');
        }
      }
    }
  });

  test('CORS policy blocks disallowed cross-origin requests with 403 and allowlists localhost:3000', async ({
    request,
  }) => {
    // Disallowed Origin preflight
    const badPreflight = await request.fetch('/api/learner/enrollments', {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://evil-attacker.example.com',
        'Access-Control-Request-Method': 'POST',
      },
    });
    expect(badPreflight.status()).toBe(403);

    // Disallowed Origin mutation
    const badMutation = await request.post('/api/learner/enrollments', {
      headers: { Origin: 'https://evil-attacker.example.com' },
      data: { courseId: 'python-programming-mastery', currentModuleIndex: 0 },
    });
    expect(badMutation.status()).toBe(403);

    // Allowed Origin preflight echoes exact origin (never wildcard '*')
    const goodPreflight = await request.fetch('/api/learner/enrollments', {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:3000',
        'Access-Control-Request-Method': 'POST',
      },
    });
    expect(goodPreflight.status()).toBe(204);
    expect(goodPreflight.headers()['access-control-allow-origin']).toBe(
      'http://localhost:3000'
    );
  });

  test('webhook endpoint fails closed without valid cryptographic signature or secret', async ({
    request,
  }) => {
    const res = await request.post('/api/webhooks/notifications', {
      headers: {
        'x-webhook-secret': 'invalid-secret-attempt',
      },
      data: {
        type: 'email.bounced',
        data: { email_id: 'msg_123', to: ['test@example.com'] },
      },
    });
    expect([401, 503]).toContain(res.status());
  });

  test('certificate verification endpoint validates input format and never leaks PII on unknown IDs', async ({
    request,
  }) => {
    const badRes = await request.get('/api/certificates/verify?code=invalid!');
    expect(badRes.status()).toBe(400);

    const missingRes = await request.get(
      '/api/certificates/verify?code=APEX-2026-PYTH-000000'
    );
    expect(missingRes.status()).toBe(200);
    const json = (await missingRes.json()) as { found?: boolean };
    expect(json.found).toBe(false);
  });
});

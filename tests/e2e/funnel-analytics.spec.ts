import { expect, test } from '@playwright/test';

/**
 * First-party funnel analytics: /api/events validation + graceful
 * no-env degradation, and browser beacons on key routes with no
 * console errors. Persistence itself needs migration 0004 in
 * Supabase, so `recorded` may be false locally — that is the
 * documented no-op path, not a failure.
 */

const SESSION_ID = '123e4567-e89b-42d3-a456-426614174000';

test.describe('Funnel analytics', () => {
  test('POST /api/events accepts allowlisted client events, rejects the rest', async ({
    request,
  }) => {
    const ok = await request.post('/api/events', {
      data: { event: 'page_visit', sessionId: SESSION_ID, route: '/' },
    });
    expect(ok.status()).toBe(202);
    expect((await ok.json()).ok).toBe(true);

    const pricing = await request.post('/api/events', {
      data: { event: 'pricing_view', sessionId: SESSION_ID, route: '/pricing' },
    });
    expect(pricing.status()).toBe(202);

    const lesson = await request.post('/api/events', {
      data: {
        event: 'lesson1_start',
        sessionId: SESSION_ID,
        route: '/courses/python-programming-mastery/lesson/1',
        courseId: 'python-programming-mastery',
      },
    });
    expect(lesson.status()).toBe(202);

    // Server-only events must not be spoofable from the browser.
    for (const event of ['trial_start', 'checkout_start', 'payment_success']) {
      const res = await request.post('/api/events', {
        data: { event, sessionId: SESSION_ID, route: '/pricing' },
      });
      expect(res.status(), event).toBe(400);
    }

    const badRoute = await request.post('/api/events', {
      data: { event: 'page_visit', sessionId: SESSION_ID, route: '/admin' },
    });
    expect(badRoute.status()).toBe(400);

    const badCourse = await request.post('/api/events', {
      data: {
        event: 'lesson1_complete',
        sessionId: SESSION_ID,
        route: '/courses/nope/lesson/1',
        courseId: 'nope',
      },
    });
    expect(badCourse.status()).toBe(400);
  });

  test('key routes beacon page_visit/pricing_view with no console errors', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(String(err)));

    const events: Array<Record<string, unknown>> = [];
    await page.route('**/api/events', async (route) => {
      try {
        events.push(route.request().postDataJSON());
      } catch {
        // sendBeacon Blob bodies still parse as JSON via postDataJSON
      }
      await route.fulfill({
        status: 202,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, recorded: false }),
      });
    });

    await page.goto('/');
    await page.goto('/pricing');
    await page.goto('/courses/python-programming-mastery/lesson/1');
    await page.waitForTimeout(1500);

    const names = events.map((e) => e.event);
    expect(names).toContain('page_visit');
    expect(names).toContain('pricing_view');
    expect(names).toContain('lesson1_start');
    // No PII-shaped fields ever leave the browser.
    for (const e of events) {
      expect(Object.keys(e).sort()).toEqual(
        ['courseId', 'currency', 'event', 'plan', 'route', 'sessionId'].sort()
      );
    }
    expect(consoleErrors).toEqual([]);
  });
});

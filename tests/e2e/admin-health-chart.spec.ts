import { expect, test } from '@playwright/test';

function makeIsoDateDaysAgo(daysAgo: number): string {
  const d = new Date(Date.now() - daysAgo * 86_400_000);
  return d.toISOString().slice(0, 10);
}

function makeShortLabel(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

test.describe('Admin Health Dashboard — Recharts Daily API Call Volume Widget', () => {
  test('visualizes 14-day daily API call volumes against DAILY_API_CALL_CAP and supports 7D/14D & scale toggles', async ({
    page,
  }) => {
    const dailyApiCap = 5000;
    const warningThreshold = 4000;
    const sampleCounts = [
      420, 610, 890, 1240, 980, 1510, 2120, 2680, 3140, 3590, 4180, 3890, 5120, 4320,
    ];

    const dailySeries = sampleCounts.map((apiWrites, idx) => {
      const daysAgo = sampleCounts.length - 1 - idx;
      const date = makeIsoDateDaysAgo(daysAgo);
      const webhookEvents = Math.round(apiWrites * 0.08);
      const totalApiCalls = apiWrites + webhookEvents;
      return {
        date,
        label: makeShortLabel(date),
        apiWrites,
        webhookEvents,
        emailSends: Math.round(apiWrites * 0.04),
        totalApiCalls,
        dailyApiCap,
        warningThreshold,
        utilizationPct: Math.round((totalApiCalls / dailyApiCap) * 100),
      };
    });

    const today = dailySeries[dailySeries.length - 1];

    await page.route('**/api/admin/auth', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          authenticated: true,
          email: 'admin@apex.com',
          method: 'bearer',
          needsSetup: false,
          configuredViaEnv: true,
        }),
      });
    });

    await page.route('**/api/admin/overview', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          adminEmail: 'admin@apex.com',
          authMethod: 'bearer',
          supabaseConfigured: true,
          catalogSummary: {
            totalCourses: 4,
            totalLessons: 48,
            totalTracks: 4,
            courses: [],
          },
        }),
      });
    });

    await page.route('**/api/admin/notifications', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          providerStatus: {
            resendConfigured: false,
            postmarkConfigured: false,
            activeProvider: 'preview',
            fromAddress: 'noreply@apexacademy.dev',
            webhookSecretConfigured: true,
          },
          previews: {
            welcome: { subject: 'Welcome', html: '<p>Welcome</p>', text: 'Welcome' },
            course_completion: { subject: 'Completed', html: '<p>Done</p>', text: 'Done' },
            weekly_streak: { subject: 'Streak', html: '<p>Streak</p>', text: 'Streak' },
          },
          logs: [],
        }),
      });
    });

    await page.route('**/api/admin/operations', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          health: {
            supabaseConfigured: true,
            serviceRoleConfigured: true,
            dbReachable: true,
            dbLatencyMs: 24,
            migrations: [
              { version: '0001', description: 'Initial curriculum schema', appliedAt: new Date().toISOString() },
              { version: '0002', description: 'Ops hardening & spend guard', appliedAt: new Date().toISOString() },
            ],
            targetMigration: '0002',
            emailStatus: {
              activeProvider: 'preview',
              webhookSecretConfigured: true,
            },
          },
          errors: [],
          spend: {
            usageDate: today.date,
            envDailyApiCap: dailyApiCap,
            counters: {
              email_sends: today.emailSends,
              api_writes: today.apiWrites,
              webhook_events: today.webhookEvents,
            },
            rules: {
              dailyEmailCap: 500,
              dailyApiCap,
              warningThresholdPct: 80,
              haltEmailsOnCap: true,
              updatedAt: new Date().toISOString(),
            },
            alerts: [
              {
                id: 'sp_warn_1',
                usageDate: today.date,
                metric: 'api_writes',
                level: 'warning',
                observedCount: today.apiWrites,
                thresholdCount: warningThreshold,
                message: `Daily api_writes usage crossed 80% warning threshold (${today.apiWrites}/${dailyApiCap}).`,
                acknowledged: false,
                createdAt: new Date().toISOString(),
              },
            ],
            emailUtilizationPct: 35,
            apiUtilizationPct: Math.min(100, today.utilizationPct),
            emailCircuitOpen: false,
            dailySeries,
          },
          jobs: [],
          backups: [],
          webhooks: [],
        }),
      });
    });

    await page.goto('/admin');
    await expect(
      page.getByRole('tab', { name: 'Health, Spend, Jobs & Backups' })
    ).toBeVisible({ timeout: 20_000 });

    await page.getByRole('tab', { name: 'Health, Spend, Jobs & Backups' }).click();

    const widget = page.getByTestId('admin-api-volume-widget');
    await expect(widget).toBeVisible();
    await expect(
      widget.getByRole('heading', { name: 'Daily API Call Volume vs. Cap Threshold' })
    ).toBeVisible();
    await expect(widget.getByText('DAILY_API_CALL_CAP=5,000')).toBeVisible();
    await expect(widget.getByText(today.totalApiCalls.toLocaleString())).toBeVisible();
    await expect(widget.getByText('Warning >= 80%')).toBeVisible();

    // Verify Recharts SVG actually rendered with non-zero bounding box
    const chartSvg = widget.locator('svg.recharts-surface').first();
    await expect(chartSvg).toBeVisible();
    const box = await chartSvg.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(300);
    expect(box?.height ?? 0).toBeGreaterThan(150);

    // Toggle 7D window & Zoom Activity scale cleanly
    await widget.getByRole('button', { name: '7D' }).click();
    await expect(widget.getByText('Peak Day (7D Window)')).toBeVisible();

    await widget.getByRole('button', { name: '14D' }).click();
    await expect(widget.getByText('Peak Day (14D Window)')).toBeVisible();

    await widget.getByRole('button', { name: 'Zoom Activity' }).click();
    await expect(widget.getByText(/Showing zoomed activity axis/i)).toBeVisible();

    await widget.getByRole('button', { name: 'Cap Scale' }).click();
    await expect(widget.getByText(/Switch to Zoom Activity/i)).toBeVisible();

    await widget.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: 'test-results/screenshots/admin-health-chart.png',
      fullPage: false,
    });
  });
});

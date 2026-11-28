import { expect, test } from '@playwright/test';
import {
  attachE2EBackendMocks,
  createE2EBackendStore,
} from './helpers/supabase-mock';

test.describe('Mobile Viewport (390x844) & Visual Layout Audit', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('renders home, signup, mobile navigation drawer, and lesson 01 preview without horizontal overflow', async ({
    page,
  }) => {
    const store = createE2EBackendStore();
    await attachE2EBackendMocks(page, store);

    // 1. Mobile Home Catalog
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'Capstone-Driven Courses' })
    ).toBeVisible();

    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(homeOverflow).toBe(false);
    await page.screenshot({
      path: 'test-results/screenshots/mobile-home.png',
      fullPage: false,
    });

    // Open mobile navigation drawer cleanly
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await expect(page.getByRole('button', { name: 'Catalog', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Close navigation menu' }).click();

    // 2. Mobile Signup Flow
    await page.goto('/signup?enroll=python-programming-mastery');
    await expect(
      page.getByRole('heading', { name: 'Create your learner account' })
    ).toBeVisible();

    const signupOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(signupOverflow).toBe(false);
    await page.screenshot({
      path: 'test-results/screenshots/mobile-signup.png',
      fullPage: true,
    });

    // 3. Mobile Lesson 01 Preview Workspace
    await page.goto('/?preview=python-programming-mastery');
    await expect(
      page.getByText('Free Lesson 01 Preview:', { exact: false })
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('#sandbox-editor')).toBeVisible();

    const playerOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(playerOverflow).toBe(false);
    await page.screenshot({
      path: 'test-results/screenshots/mobile-player.png',
      fullPage: false,
    });
  });
});

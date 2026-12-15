import { expect, test, type Page } from '@playwright/test';
import {
  attachE2EBackendMocks,
  createE2EBackendStore,
} from './helpers/supabase-mock';

const WIDTHS = [320, 375, 393, 430, 1440];
const NAV_LABELS = ['Courses', 'Pricing', '20 Answers', 'Verify', 'FAQ'];
const ROUTES = [
  '/',
  '/courses',
  '/courses/python-programming-mastery',
  '/pricing',
  '/20-answers',
  '/verify',
  '/signin',
  '/signup',
  '/courses/python-programming-mastery/lesson/1',
];

async function dismissTour(page: Page) {
  const skip = page.getByRole('button', { name: 'Skip Tour' });
  if (await skip.isVisible().catch(() => false)) {
    await skip.click().catch(() => undefined);
  }
}

async function expectNoOverflow(page: Page, label = '') {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth, `overflow at ${label}: ${scrollWidth} > ${innerWidth}`).toBeLessThanOrEqual(
    innerWidth + 1
  );
}

test.describe('Section 3: UX / navigation', () => {
  test('same header nav on every route at 320/375/393/430/1440, no overflow or console errors', async ({
    page,
  }) => {
    const store = createE2EBackendStore();
    await attachE2EBackendMocks(page, store);
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ROUTES) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        const header = page.locator('header').first();
        await expect(header).toBeVisible();
        await expect(
          header.getByRole('link', { name: 'Apex Academy Home' })
        ).toBeVisible();

        if (width >= 768) {
          const nav = header.getByRole('navigation', { name: 'Primary Navigation' });
          for (const label of NAV_LABELS) {
            await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible();
          }
          await expect(header.getByRole('link', { name: 'Sign In' })).toBeVisible();
        } else {
          const mobileNav = header.getByRole('navigation', { name: 'Mobile Navigation' });
          await expect(async () => {
            if (!(await mobileNav.isVisible().catch(() => false))) {
              await header.getByRole('button', { name: 'Open navigation menu' }).click();
            }
            await expect(mobileNav).toBeVisible({ timeout: 2000 });
          }).toPass({ timeout: 20000 });
          for (const label of NAV_LABELS) {
            await expect(
              mobileNav.getByRole('link', { name: label, exact: true })
            ).toBeVisible();
          }
          await expect(header.getByRole('link', { name: 'Sign In' })).toBeVisible();
          await dismissTour(page);
          await header.getByRole('button', { name: 'Close navigation menu' }).click();
        }
        await expectNoOverflow(page, `${route} @${width}`);
      }
    }
    expect(consoleErrors).toEqual([]);
  });

  test('/verify direct: title, sample lookup, deep link, old links redirect', async ({
    page,
  }) => {
    const store = createE2EBackendStore();
    await attachE2EBackendMocks(page, store);

    await page.goto('/verify');
    await expect(page).toHaveTitle(/Verify a Certificate/);
    await expect(
      page.getByRole('heading', { name: 'Verified Certificates' })
    ).toBeVisible();
    await page.locator('#verify-lookup').fill('APEX-2026-PYTH-4892');
    await expect(page.getByText('Sample Demo Credential (Not Issued)')).toBeVisible();

    await page.goto('/verify?code=APEX-2026-PYTH-4892');
    await expect(page.getByText('Sample Demo Credential (Not Issued)')).toBeVisible();

    await page.goto('/?verify=APEX-2026-PYTH-4892');
    await expect(page).toHaveURL(/\/verify\?.*code=APEX-2026-PYTH-4892/);
    await expect(page.getByText('Sample Demo Credential (Not Issued)')).toBeVisible();

    await page.goto('/registry');
    await expect(page).toHaveURL(/\/verify$/);
  });

  test('Lesson 1 direct URL: title, breadcrumbs, guest work, sane back button', async ({
    page,
  }) => {
    const store = createE2EBackendStore();
    await attachE2EBackendMocks(page, store);

    // Homepage CTA lands on the shareable lesson route.
    await page.goto('/');
    const pythonCard = page
      .locator('article')
      .filter({ has: page.getByRole('heading', { name: 'Python', exact: true }) })
      .first();
    await expect(async () => {
      if (!/lesson\/1$/.test(page.url())) {
        await pythonCard.getByRole('button', { name: 'Try Lesson 1' }).click();
      }
      await expect(page).toHaveURL(/\/courses\/python-programming-mastery\/lesson\/1$/, {
        timeout: 3000,
      });
    }).toPass({ timeout: 30000 });
    await expect(page).toHaveTitle(/Lesson 1 \(Free\)/);
    await expect(page.getByText('Lesson 1 free preview:', { exact: false })).toBeVisible();
    await dismissTour(page);

    const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(crumbs.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(crumbs.getByRole('link', { name: 'Courses' })).toBeVisible();
    await expect(crumbs.getByRole('link', { name: 'Python', exact: true })).toBeVisible();
    await expect(crumbs.getByText('Lesson 1 (free)')).toBeVisible();

    // Unified step labels, Modules in the lesson bar (no floating tab).
    const pills = page.getByTestId('lesson-step-pills');
    await expect(pills.getByRole('button', { name: /Handbook/ })).toBeVisible();
    await expect(pills.getByRole('button', { name: /Quiz/ })).toBeVisible();
    await expect(pills.getByRole('button', { name: /Practice/ })).toBeVisible();
    await expect(page.getByTestId('toggle-module-sidebar')).toBeVisible();

    // Back returns home; forward returns to the lesson.
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/lesson\/1$/);
    await expect(page.getByText('Lesson 1 free preview:', { exact: false })).toBeVisible();

    // Direct entry + breadcrumb to the course page.
    await page.goto('/courses/python-programming-mastery/lesson/1');
    await expect(page.locator('#sandbox-editor')).toBeVisible();
    await dismissTour(page);
    await crumbs.getByRole('link', { name: 'Python', exact: true }).click();
    await expect(page).toHaveURL(/\/courses\/python-programming-mastery$/);
    await expect(
      page.getByRole('navigation', { name: 'Breadcrumb' }).getByText('Python')
    ).toBeVisible();
  });

  test('cards have no nested interactive elements; catalogue search uses a grid', async ({
    page,
  }) => {
    const store = createE2EBackendStore();
    await attachE2EBackendMocks(page, store);

    for (const route of ['/', '/courses']) {
      await page.goto(route);
      await expect(page.getByTestId('course-catalog-list')).toBeVisible();
      const nested = await page.evaluate(() => {
        const bad: string[] = [];
        document.querySelectorAll('a, button, [role="link"], [role="button"]').forEach((el) => {
          const inner = el.querySelector('a, button, input, select, textarea');
          if (inner) bad.push(`${el.tagName} > ${inner.tagName}`);
        });
        return bad;
      });
      expect(nested).toEqual([]);
    }

    await page.goto('/courses');
    await page.getByTestId('catalog-search-input').fill('python');
    const list = page.getByTestId('course-catalog-list');
    await expect(list).toBeVisible();
    const display = await list.evaluate((el) => getComputedStyle(el).display);
    expect(display).toBe('grid');
    await expect(
      list.getByRole('heading', { name: 'Python', exact: true })
    ).toBeVisible();
  });
});

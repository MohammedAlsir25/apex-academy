import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

/**
 * Section 8 accessibility regression checks: landmarks/heading order,
 * skip link, modal focus trap, pressed-state toggles and form-error focus.
 * Axe runs when axe-core is present in node_modules (transitive dependency).
 */

const ROUTES = [
  '/',
  '/courses',
  '/courses/python-programming-mastery',
  '/courses/python-programming-mastery/lesson/1',
  '/pricing',
  '/verify',
  '/20-answers',
  '/signin',
];

test.describe('Accessibility (Section 8)', () => {
  test('every main route has one main landmark, one h1 and no heading skips', async ({
    page,
  }) => {
    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: 'networkidle' });
      const structure = await page.evaluate(() => {
        const levels = Array.from(
          document.querySelectorAll('h1,h2,h3,h4,h5,h6')
        ).map((h) => Number(h.tagName[1]));
        let skip = false;
        for (let i = 1; i < levels.length; i += 1) {
          if (levels[i] > levels[i - 1] + 1) skip = true;
        }
        return {
          mains: document.querySelectorAll('main').length,
          h1s: document.querySelectorAll('h1').length,
          skip,
        };
      });
      expect(structure, route).toEqual({ mains: 1, h1s: 1, skip: false });
    }
  });

  test('axe WCAG A/AA has no violations on main routes', async ({ page }) => {
    const axePath = path.join(process.cwd(), 'node_modules/axe-core/axe.min.js');
    test.skip(!fs.existsSync(axePath), 'axe-core not installed');
    const axeSrc = fs.readFileSync(axePath, 'utf8');
    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await page.evaluate(axeSrc);
      const violations = await page.evaluate(async () => {
        const axe = (
          window as unknown as {
            axe: {
              run: (
                ctx: Document,
                opts: unknown
              ) => Promise<{ violations: { id: string }[] }>;
            };
          }
        ).axe;
        const result = await axe.run(document, {
          runOnly: {
            type: 'tag',
            values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
          },
        });
        return result.violations.map((v) => v.id);
      });
      expect(violations, route).toEqual([]);
    }
  });

  test('skip link is first tab stop and moves focus to main', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveText(/Skip to main content/);
    await page.keyboard.press('Enter');
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.id))
      .toBe('main-content');
  });

  test('onboarding dialog takes focus, traps Tab and closes on Escape', async ({
    page,
  }) => {
    await page.goto('/courses/python-programming-mastery/lesson/1', {
      waitUntil: 'networkidle',
    });
    const dialog = page.locator('[data-testid="workspace-onboarding-modal"]');
    await expect(dialog).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            !!document.activeElement?.closest(
              '[data-testid="workspace-onboarding-modal"]'
            )
        )
      )
      .toBe(true);
    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(
        () =>
          !!document.activeElement?.closest(
            '[data-testid="workspace-onboarding-modal"]'
          )
      );
      expect(inside).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('pricing interval toggle exposes pressed state', async ({ page }) => {
    await page.goto('/pricing', { waitUntil: 'networkidle' });
    const monthly = page.getByRole('button', { name: /Monthly/ }).first();
    await monthly.click();
    await expect(monthly).toHaveAttribute('aria-pressed', 'true');
  });

  test('sign-in error moves focus to the alert and marks fields invalid', async ({
    page,
  }) => {
    await page.goto('/signin', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Sign In to Workspace/ }).click();
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.id))
      .toBe('auth-error');
    await expect(page.locator('#auth-email')).toHaveAttribute(
      'aria-invalid',
      'true'
    );
  });
});

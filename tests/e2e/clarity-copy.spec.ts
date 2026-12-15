import { expect, test } from '@playwright/test';

/**
 * Clarity-of-offer regression checks (Section 2):
 * - plain words instead of capstone/scaffolded/rubric/sandbox/deliverable/ship
 * - the free tier is always qualified (Lesson 1 no sign-up, Lessons 2-3 free
 *   account, Lessons 4-12 paid)
 * - no unverifiable claims (168 checks, hiring panels, 5 seconds, crypto)
 * - one terminology: "Cyber Security", Beginner/Intermediate levels
 * - no horizontal overflow at phone and desktop widths
 */
const JARGON =
  /\b(capstones?|scaffold\w*|rubrics?|sandbox\w*|deliverables?|shipped|shipping|hiring panels?|cryptograph\w*|job-ready|foundational|cybersecurity)\b/i;

const ROUTES = [
  '/',
  '/courses',
  '/courses/cybersecurity-analyst-defense',
  '/pricing',
] as const;

const WIDTHS = [320, 375, 393, 430, 1440] as const;

test.describe('Clarity of offer copy', () => {
  test('hero states who it is for, what they build, what is free, and the price', async ({
    page,
  }) => {
    await page.goto('/');
    const hero = page.locator('section').first();
    await expect(hero).toContainText('For beginners and career-switchers');
    await expect(hero).toContainText('build a finished project');
    await expect(hero).toContainText('Lesson 1 free and no sign-up');
    await expect(hero).toContainText('Lessons 2–3 free with a free account');
    await expect(hero).toContainText('Lessons 4–12');
    await expect(hero).toContainText('$49 (179 AED) for 31 days');
    await expect(hero).toContainText('no card upfront');
    await expect(hero).not.toContainText(/cancel anytime/i);
  });

  test('public pages use plain words and qualified free-tier wording', async ({
    page,
  }) => {
    for (const route of ROUTES) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      const text = await page.locator('body').innerText();
      expect(text, `${route} should not contain jargon`).not.toMatch(JARGON);
      expect(text, `${route} should not claim 168 checks/labs`).not.toMatch(
        /168 (automated|browser|checks|labs)/i
      );
      expect(text, `${route} should not claim 5-second verification`).not.toMatch(
        /audit in 5 seconds|verify in 5 seconds/i
      );
      expect(text, `${route} should qualify the free lessons`).toMatch(
        /Lesson 1 (is )?free[^.]*no sign-up/i
      );
      expect(text, `${route} should qualify Lessons 2-3`).toMatch(
        /Lessons 2–3[^.]*free/i
      );
      expect(text, `${route} should state Lessons 4-12 are paid`).toMatch(
        /Lessons 4–12[^.]*paid/i
      );
    }
  });

  test('Cyber Security title and level are consistent and explained', async ({
    page,
  }) => {
    await page.goto('/courses/cybersecurity-analyst-defense');
    await expect(
      page.getByRole('heading', { name: 'Cyber Security', exact: true })
    ).toBeVisible();
    await expect(page.locator('body')).toContainText('Level: Intermediate');
    await expect(page.locator('body')).toContainText(
      'From Lesson 3 you write SQL'
    );

    await page.goto('/courses');
    await page.waitForLoadState('networkidle');
    // One level terminology everywhere (Section 4): no per-course special
    // case on the card; the catalogue explains what Intermediate means.
    await expect(page.locator('body')).toContainText(
      'Intermediate: Starts with the basics but moves faster'
    );
    await expect(page.locator('body')).not.toContainText(
      'Intermediate · starts with basics'
    );
    await expect(page.locator('body')).toContainText('Beginner');
  });

  test('no horizontal overflow at phone and desktop widths', async ({
    page,
  }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ROUTES) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        const overflow = await page.evaluate(() => {
          const el = document.documentElement;
          return el.scrollWidth - el.clientWidth;
        });
        expect(
          overflow,
          `${route} at ${width}px should not overflow horizontally`
        ).toBeLessThanOrEqual(1);
      }
    }
  });
});

import { expect, test, type Page } from '@playwright/test';

/**
 * Section 4: content / course presentation.
 * - every course page shows the existing prices, level, duration, lessons
 *   and the qualified free tier
 * - no raw markdown artefacts (` or **) in rendered course copy
 * - per-course syllabus, final project, scoring checklist + pass mark and
 *   a clearly labelled sample scoresheet
 * - catalogue cards agree with course pages (price + level wording)
 * - 20 Answers role list is grouped and searchable
 * - lesson Q&A samples are honestly labelled, with no fake names/likes
 * - no horizontal overflow at 320/375/393/430/1440
 */

const SLUGS = [
  'python-programming-mastery',
  'prompt-engineering-systems',
  'machine-learning-engineering',
  'fullstack-web-typescript',
  'ai-for-business-leaders',
  'sql-relational-mastery',
  'data-analyst-bi-track',
  'cybersecurity-analyst-defense',
  'excel-financial-modeling',
  'computer-support-specialist',
  'ui-ux-product-designer',
  'agile-project-management',
  'digital-marketing-specialist',
  'social-media-specialist',
] as const;

const WIDTHS = [320, 375, 393, 430, 1440] as const;

/** Visible text with code/pre blocks removed (code may legitimately show **). */
async function proseText(page: Page): Promise<string> {
  return page.evaluate(() => {
    const clone = document.body.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('code, pre, script, style').forEach((el) => el.remove());
    return clone.innerText;
  });
}

async function expectNoOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => {
    const el = document.documentElement;
    return el.scrollWidth - el.clientWidth;
  });
  expect(overflow, `${label} should not overflow horizontally`).toBeLessThanOrEqual(1);
}

test.describe('Course content presentation (Section 4)', () => {
  test('all 14 course pages show price, level, checklist and no markdown artefacts', async ({
    page,
  }) => {
    for (const slug of SLUGS) {
      await page.goto(`/courses/${slug}`);
      const body = page.locator('body');

      const price = page.getByTestId('course-price');
      await expect(price, `${slug} price block`).toBeVisible();
      await expect(price).toContainText('$79 (289 AED)');
      await expect(price).toContainText('$49 for 31 days (179 AED for 31 days)');
      await expect(price).toContainText('$299 for 366 days (1,099 AED for 366 days)');
      await expect(price).toContainText('no card');
      await expect(price).not.toContainText(/cancel anytime/i);
      await expect(price).toContainText('Lesson 1 is free with no sign-up');
      await expect(price).toContainText('Lessons 4–12 are paid');

      await expect(body).toContainText(/Level: (Beginner|Intermediate)\./);
      await expect(body).toContainText('12 lessons');
      await expect(body).toContainText('Your final project (Lesson 12)');
      await expect(body).toContainText('Skills this course covers');
      await expect(body).toContainText('12-Lesson Piece-by-Piece Syllabus');
      await expect(body).toContainText('Free · no sign-up');
      await expect(body).toContainText('Free with an account');

      const checklist = page.getByTestId('course-scoring-checklist');
      await expect(checklist, `${slug} scoring checklist`).toBeVisible();
      await expect(checklist).toContainText('pass mark 80/100');
      await expect(checklist).toContainText('Sample scoresheet');
      await expect(checklist).toContainText('Sample — not a real student');
      await expect(checklist).toContainText(/Sample total \(illustrative only\)/);

      const prose = await proseText(page);
      expect(prose, `${slug} should not leak backticks`).not.toContain('`');
      expect(prose, `${slug} should not leak **`).not.toContain('**');
      expect(prose, `${slug} should not show seeded Q&A names`).not.toContain('Amina K.');
    }
  });

  test('catalogue cards show the same price and level wording as course pages', async ({
    page,
  }) => {
    await page.goto('/courses');
    await page.waitForLoadState('networkidle');
    const body = page.locator('body');
    await expect(body).toContainText('$79 (289 AED) lifetime');
    await expect(body).toContainText('Apex Plus $49 (179 AED) / 31 days');
    await expect(body).toContainText(
      'Beginner: No prior experience needed — Lesson 1 starts from zero.'
    );
    await expect(body).toContainText(
      'Intermediate: Starts with the basics but moves faster'
    );
    const prose = await proseText(page);
    expect(prose).not.toContain('`');
    expect(prose).not.toContain('**');
  });

  test('20 Answers roles are grouped, searchable and level-explained', async ({
    page,
  }) => {
    await page.goto('/20-answers');
    await expect(
      page.getByRole('heading', { name: /Write your way there/ })
    ).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('body')).toContainText('Showing all 14 roles, grouped by pathway.');
    await expect(page.locator('body')).toContainText('Engineering, AI & Automation pathway · 5 roles');
    await expect(page.locator('body')).toContainText('Data, SQL & IT Operations pathway · 5 roles');
    await expect(page.locator('body')).toContainText('Design, Growth & Social pathway · 4 roles');

    await page.getByTestId('twenty-answers-role-search').fill('designer');
    await expect(page.locator('body')).toContainText(/of 14 roles match/);
    await expect(
      page.locator('label', { hasText: 'Product & UI/UX Designer' })
    ).toBeVisible();
    await expect(
      page.locator('label', { hasText: 'Backend & Automation Engineer' })
    ).toHaveCount(0);

    await page.getByTestId('twenty-answers-role-search').fill('beginner');
    await expect(page.locator('body')).toContainText('8 of 14 roles match');
    await expect(page.locator('body')).toContainText(
      'Beginner — No prior experience needed'
    );
  });

  test('lesson Q&A samples are labelled, with no fake names or like counts', async ({
    page,
  }) => {
    await page.goto('/courses/python-programming-mastery/lesson/1');
    await page.waitForLoadState('networkidle');
    const onboarding = page.getByTestId('workspace-onboarding-modal');
    if (await onboarding.isVisible().catch(() => false)) {
      await page.getByRole('button', { name: 'Close classroom guide' }).click();
      await expect(onboarding).toBeHidden();
    }
    await page.getByRole('button', { name: /^Q&A/ }).first().click();
    const body = page.locator('body');
    await expect(body).toContainText('Sample question — not a real learner');
    await expect(body).toContainText('they are not posts from real');
    await expect(body).not.toContainText('Amina K.');
    await expect(body).not.toContainText('Cohort Mentor');
    const prose = await proseText(page);
    expect(prose).not.toContain('`');
    expect(prose).not.toContain('**');
  });

  test('no horizontal overflow at phone and desktop widths', async ({ page }) => {
    const routes = [
      '/courses',
      '/courses/python-programming-mastery',
      '/courses/cybersecurity-analyst-defense',
      '/20-answers',
    ];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of routes) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        await expectNoOverflow(page, `${route} at ${width}px`);
      }
    }
  });
});

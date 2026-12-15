import { expect, test, type Page } from '@playwright/test';

/**
 * APEX-27/28/29: "20 Answers" exercise — full guest flow, refresh
 * persistence, export download, free Lesson 1 CTA, secondary placement,
 * and no horizontal overflow at mobile/desktop widths.
 */

const WIDTHS = [320, 375, 393, 430, 1440];

async function expectNoOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(overflow).toBe(false);
}

test.describe('20 Answers exercise (APEX-27/28/29)', () => {
  test('full flow: role + timeframe, 20 answers, choose, results, export, Lesson 1', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/20-answers');
    await expect(
      page.getByRole('heading', { name: /Write your way there/ })
    ).toBeVisible();
    await expectNoOverflow(page);

    // Setup: target role (Data Analyst course) + 12 months.
    await page
      .locator('label', { hasText: 'Product & BI Data Analyst' })
      .click();
    await page.getByRole('radio', { name: '12 months' }).click();
    await expect(
      page.getByText(/move towards becoming a Product & BI Data Analyst/)
    ).toBeVisible();
    await page.getByTestId('twenty-answers-begin').click();

    await expect(
      page.getByRole('heading', {
        name: /What could you learn and build in the next 12 months/,
      })
    ).toBeVisible();
    await expect(page.getByTestId('twenty-answers-progress')).toHaveText(
      '0/20 answers'
    );

    // Category hints never insert text.
    await page.getByRole('button', { name: 'Projects', exact: true }).click();
    await expect(page.getByTestId('twenty-answers-answer-1')).toHaveValue('');

    for (let i = 1; i <= 20; i += 1) {
      await page
        .getByTestId(`twenty-answers-answer-${i}`)
        .fill(`Answer ${i}: a concrete step I could take`);
    }
    await expect(page.getByTestId('twenty-answers-progress')).toHaveText(
      '20/20 answers'
    );

    // Edit + delete + re-add keeps progress honest.
    await page.getByRole('button', { name: 'Delete answer 20' }).click();
    await expect(page.getByTestId('twenty-answers-progress')).toHaveText(
      '19/20 answers'
    );
    await expect(page.getByTestId('twenty-answers-to-choose')).toBeDisabled();
    await page
      .getByTestId('twenty-answers-answer-20')
      .fill('Answer 20: ship a small dashboard and write up the decisions');

    // Refresh persistence: draft survives, stage restored.
    await page.reload();
    await expect(page.getByTestId('twenty-answers-progress')).toHaveText(
      '20/20 answers'
    );
    await expect(page.getByTestId('twenty-answers-answer-1')).toHaveValue(
      'Answer 1: a concrete step I could take'
    );

    // Choose strongest -> results with real capstone artefact.
    await page.getByTestId('twenty-answers-to-choose').click();
    await page.getByTestId('twenty-answers-choose-20').click();
    await page.getByTestId('twenty-answers-confirm-choice').click();
    await expect(
      page.getByRole('heading', { name: 'Start with this one' })
    ).toBeVisible();
    await expect(
      page.getByText('ship a small dashboard and write up the decisions')
    ).toBeVisible();
    await expect(
      page.getByText('Executive Growth Funnel & Experiment Decision System')
    ).toBeVisible();
    // Honest save copy: no email/account promise.
    await expect(page.getByText(/not saved to an Apex Academy account/)).toBeVisible();
    await expectNoOverflow(page);

    // Export downloads without signup and contains all 20 answers.
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('twenty-answers-export').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('apex-20-answers-plan.md');
    const downloadPath = await download.path();
    expect(downloadPath).toBeTruthy();
    const fs = await import('node:fs');
    const plan = fs.readFileSync(downloadPath as string, 'utf8');
    expect(plan).toContain('Answer 1: a concrete step I could take');
    expect(plan).toContain('ship a small dashboard');
    expect(plan).toContain('Executive Growth Funnel & Experiment Decision System');

    // Funnel events recorded locally by source.
    const counters = await page.evaluate(() =>
      JSON.parse(
        window.localStorage.getItem('apex_twenty_answers_events_v1') ?? '{}'
      )
    );
    for (const event of [
      'twenty_answers_started',
      'twenty_answers_answer_10',
      'twenty_answers_completed_20',
      'twenty_answers_answer_chosen',
      'twenty_answers_plan_exported',
    ]) {
      expect(
        Object.keys(counters).some((key) => key.startsWith(`${event}:`)),
        `missing event ${event}`
      ).toBe(true);
    }

    // Primary CTA opens the recommended course's free Lesson 1 (guest flow).
    await page.getByTestId('twenty-answers-lesson1-cta').click();
    await expect(page).toHaveURL(/\/courses\/data-analyst-bi-track\/lesson\/1/);
    await expect(
      page.getByText('Lesson 1 free preview:', { exact: false })
    ).toBeVisible({ timeout: 20_000 });

    expect(consoleErrors).toEqual([]);
  });

  test('setup renders without overflow at 320/375/393/430/1440', async ({
    page,
  }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/20-answers');
      await expect(page.getByTestId('twenty-answers-exercise')).toBeVisible();
      await expect(page.getByTestId('twenty-answers-begin')).toBeVisible();
      await expectNoOverflow(page);
    }
  });

  test('homepage entry point is secondary: below product proof and free-lesson CTA', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const promo = page.getByTestId('twenty-answers-promo-homepage');
    await expect(promo).toBeAttached();
    const order = await page.evaluate(() => {
      const promoEl = document.querySelector(
        '[data-testid="twenty-answers-promo-homepage"]'
      );
      const proofHeading = Array.from(document.querySelectorAll('h2')).find(
        (h) => /projects you can walk through|finished project/i.test(h.textContent ?? '')
      );
      const heroCta = Array.from(document.querySelectorAll('a,button')).find(
        (el) => /Try Lesson 1|Lesson 1 free/i.test(el.textContent ?? '')
      );
      const follows = (a: Element | null | undefined, b: Element | null) =>
        Boolean(
          a &&
            b &&
            a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
        );
      return {
        promoAfterHeroCta: follows(heroCta, promoEl),
        promoAfterProof: follows(proofHeading, promoEl),
      };
    });
    expect(order.promoAfterHeroCta).toBe(true);
    expect(order.promoAfterProof).toBe(true);
    await expectNoOverflow(page);
  });

  test('catalogue entry point links into the exercise with pathway pre-selected', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(
      `/courses?track=${encodeURIComponent('Data, SQL & IT Operations')}`
    );
    const promo = page.getByTestId('twenty-answers-promo-catalogue');
    await promo.scrollIntoViewIfNeeded();
    await expect(promo).toBeVisible();
    await promo.getByRole('link', { name: /Start the 20 Answers/ }).click();
    await expect(page).toHaveURL(/\/20-answers\?track=/);
    await expect(
      page.getByRole('heading', { name: /Write your way there/ })
    ).toBeVisible();
    await expectNoOverflow(page);
  });
});

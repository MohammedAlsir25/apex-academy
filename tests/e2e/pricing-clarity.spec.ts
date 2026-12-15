import { expect, test, type Page } from '@playwright/test';

/**
 * Section 6: conversion / pricing clarity.
 * Code truth: 7-day trial (free account, no card upfront, no auto-charge,
 * simply expires); paid plans are ONE Ziina payment, nothing auto-renews
 * (Monthly 31 days, Annual/Team 366 days, Single/Pathway lifetime);
 * no tax/fee added in checkout, VAT not stated, no refund policy published.
 * Founder-approved Option B Founding Cohort prices, AED-first;
 * Employer Verification Pass parked (not public).
 */
const WIDTHS = [320, 375, 393, 430, 1440] as const;
const MISLEADING =
  /cancel anytime|then billed|billed annually|billed once a year|subscribe now|subscribe via|monthly or annual billing/i;

async function expectNoOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => {
    const el = document.documentElement;
    return el.scrollWidth - el.clientWidth;
  });
  expect(overflow, `${label} should not overflow horizontally`).toBeLessThanOrEqual(1);
}

test.describe('Pricing clarity (Section 6)', () => {
  test('grouped comparison, honest terms, one primary trial CTA', async ({ page }) => {
    await page.goto('/pricing');
    await page.waitForLoadState('networkidle');
    const body = page.locator('body');
    const text = await body.innerText();
    expect(text).not.toMatch(MISLEADING);

    // One primary trial CTA; paying now is a de-emphasised secondary.
    await expect(page.getByTestId('start-trial-btn')).toBeVisible();
    await expect(page.getByTestId('start-trial-btn')).toContainText(/7-Day Free Trial/);
    await expect(page.getByTestId('checkout-btn-pro')).toContainText(
      /Or pay now via Ziina · .* \(no auto-renewal\)/
    );

    // Grouped Individuals vs Teams/Employers, each with who-it-is-for.
    const individuals = page.getByTestId('pricing-group-individuals');
    await expect(individuals).toContainText('For individuals');
    await expect(page.getByTestId('plan-compare-pro_monthly')).toContainText('109 AED');
    await expect(page.getByTestId('plan-compare-pro_monthly')).toContainText('31 days');
    await expect(page.getByTestId('plan-compare-pro_annual')).toContainText('549 AED');
    await expect(page.getByTestId('plan-compare-pro_annual')).toContainText('366 days');
    await expect(page.getByTestId('plan-compare-single_course')).toContainText('179 AED');
    await expect(page.getByTestId('plan-compare-single_course')).toContainText('Lifetime');
    await expect(page.getByTestId('plan-compare-track_bundle')).toContainText('479 AED');
    await expect(page.getByTestId('plan-compare-track_bundle')).toContainText('Lifetime');

    const teams = page.getByTestId('pricing-group-teams');
    await expect(teams).toContainText('For teams');
    await expect(page.getByTestId('plan-compare-team_5_seats')).toContainText('1,449 AED');
    await expect(page.getByTestId('plan-compare-team_5_seats')).toContainText('366 days');
    await expect(page.getByTestId('plan-compare-employer_verify')).toHaveCount(0);
    await expect(page.getByTestId('plan-compare-certificate_offer')).toContainText('69 AED');
    await expect(page.getByTestId('founding-terms')).toContainText('first 100 paying students');
    await expect(page.getByTestId('founding-terms')).toContainText('31 March 2027');
    await expect(page.getByTestId('founding-terms')).toContainText('179 AED');
    await expect(page.getByTestId('plan-compare-free-lookup')).toContainText('Free');

    // Trial / checkout / tax / refund-absence terms, stated plainly.
    const terms = page.getByTestId('pricing-terms');
    await expect(terms).toContainText('no card upfront');
    await expect(terms).toContainText('simply expires after 7 days');
    await expect(terms).toContainText('not charged automatically');
    await expect(terms).toContainText('nothing auto-renews');
    await expect(terms).toContainText('Monthly lasts 31 days');
    await expect(terms).toContainText('366 days');
    await expect(terms).toContainText('No tax or fee is added in our checkout');
    await expect(terms).toContainText('do not state whether VAT is included');
    await expect(terms).toContainText('No refund policy is published');
    await expect(terms).toContainText(
      '30-day final-project coaching promise (conditions apply)'
    );
  });

  test('currency toggle converts every figure on pricing', async ({ page }) => {
    await page.goto('/pricing');
    await page.waitForLoadState('networkidle');
    // AED-first for new visitors.
    await expect(page.getByTestId('plan-compare-pro_monthly')).toContainText('109 AED');
    await page.getByRole('button', { name: 'USD', exact: true }).click();
    await expect(page.getByTestId('plan-compare-pro_monthly')).toContainText('$29');
    await expect(page.getByTestId('plan-compare-pro_annual')).toContainText('$149');
    await expect(page.getByTestId('plan-compare-single_course')).toContainText('$49');
    await expect(page.getByTestId('plan-compare-track_bundle')).toContainText('$129');
    await expect(page.getByTestId('plan-compare-team_5_seats')).toContainText('$390');
    const usdText = await page.locator('body').innerText();
    expect(usdText).not.toMatch(/\d AED/);
    await page.getByRole('button', { name: 'AED', exact: true }).click();

    const comparison = page.getByTestId('pricing-comparison');
    for (const amount of [
      '109 AED',
      '549 AED',
      '179 AED',
      '479 AED',
      '69 AED',
      '1,449 AED',
    ]) {
      await expect(comparison).toContainText(amount);
    }
    // No dollar figures left anywhere on the page after toggling.
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/\$\d/);
    await expect(page.getByTestId('checkout-btn-pro')).toContainText('AED');

    // Secondary options (single/pathway/team) also follow the toggle and
    // stay de-emphasised; Employer Pass is parked and not shown.
    await page.getByTestId('toggle-secondary-plans-btn').click();
    await expect(page.getByTestId('secondary-plans-drawer')).toBeVisible();
    await expect(page.getByTestId('checkout-btn-single-course')).toContainText('179 AED');
    await expect(page.getByTestId('checkout-btn-track-bundle')).toContainText('479 AED');
    await expect(page.getByTestId('checkout-btn-team')).toContainText('1,449 AED');
    await expect(page.getByTestId('checkout-btn-employer')).toHaveCount(0);
    for (const id of ['checkout-btn-team']) {
      const cls = await page.getByTestId(id).getAttribute('class');
      expect(cls, `${id} should be secondary outline, not solid primary`).not.toContain(
        'bg-[#0056D2]'
      );
    }
    await expect(page.getByTestId('pricing-card-employer')).toHaveCount(0);
    const after = await page.locator('body').innerText();
    expect(after).not.toMatch(/\$\d/);
    expect(after).not.toMatch(MISLEADING);
  });

  test('course price deep link preselects the course, open and visible', async ({
    page,
  }) => {
    await page.goto('/courses/python-programming-mastery');
    const price = page.getByTestId('course-price');
    await expect(price).toContainText('179 AED ($49)');
    await expect(price).toContainText('109 AED for 31 days ($29 for 31 days)');
    await expect(price).toContainText('549 AED for 366 days ($149 for 366 days)');
    await expect(price).toContainText('no card');
    await expect(price).not.toContainText(/cancel anytime/i);

    await price
      .getByRole('link', { name: /preselected on pricing/ })
      .click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/plan=single_course/);
    await expect(page.getByTestId('secondary-plans-drawer')).toBeVisible();
    await expect(page.getByTestId('preselected-course-note')).toBeVisible();
    await expect(page.getByTestId('preselected-course-note')).toContainText('Python');
    await expect(page.locator('#single-course-select')).toHaveValue(
      'python-programming-mastery'
    );
    const box = await page.getByTestId('single-course-plan').boundingBox();
    const viewport = page.viewportSize();
    expect(box, 'single-course card should be on screen').not.toBeNull();
    expect(box!.y).toBeLessThan(viewport!.height);
  });

  test('home and course currency scan: both currencies, no misleading wording', async ({
    page,
  }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    let text = await page.locator('body').innerText();
    expect(text).not.toMatch(MISLEADING);
    expect(text).toContain('109 AED ($29) for 31 days');
    expect(text).toContain('no card upfront');

    await page.goto('/courses/sql-relational-mastery');
    await page.waitForLoadState('networkidle');
    text = await page.locator('body').innerText();
    expect(text).not.toMatch(MISLEADING);
    expect(text).toContain('179 AED');
    expect(text).toContain('109 AED');
    expect(text).toContain('549 AED');
  });

  test('no horizontal overflow on pricing, course and home at all widths', async ({
    page,
  }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ['/pricing', '/courses/python-programming-mastery', '/']) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        await expectNoOverflow(page, `${route} at ${width}px`);
      }
      // Deep-linked pricing (drawer open) also fits.
      await page.goto(
        '/pricing?course=python-programming-mastery&plan=single_course#single-course-plan'
      );
      await page.waitForLoadState('networkidle');
      await expect(page.getByTestId('preselected-course-note')).toBeVisible();
      await expectNoOverflow(page, `deep-linked pricing at ${width}px`);
    }
  });
});

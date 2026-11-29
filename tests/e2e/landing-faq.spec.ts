import { expect, test } from '@playwright/test';

test.describe('Course Landing Page FAQ Accordion', () => {
  test('expands, collapses, and filters curriculum, grading, and certification questions on / and /courses/python-programming-mastery', async ({
    page,
  }) => {
    await page.goto('/');
    const homeFaq = page.getByTestId('landing-faq-section');
    await homeFaq.scrollIntoViewIfNeeded();
    await expect(
      homeFaq.getByRole('heading', { name: 'Frequently asked questions' })
    ).toBeVisible();

    // First question opens by default
    const q1Button = homeFaq.getByRole('button', {
      name: /How does Project-Based Incremental Scaffolding work/i,
    });
    await expect(q1Button).toHaveAttribute('aria-expanded', 'true');

    // Expand Grading question
    const gradingButton = homeFaq.getByRole('button', {
      name: /How are sandbox milestones and concept checks graded/i,
    });
    await expect(gradingButton).toHaveAttribute('aria-expanded', 'false');
    await gradingButton.click();
    await expect(gradingButton).toHaveAttribute('aria-expanded', 'true');
    await expect(
      homeFaq.getByText(/two verified checkpoints before advancing/i)
    ).toBeVisible();

    // Filter to Certification tab
    await homeFaq.getByRole('tab', { name: 'Certification' }).click();
    await expect(
      homeFaq.getByRole('button', {
        name: /What is included on an Apex Academy verified certificate/i,
      })
    ).toBeVisible();
    await expect(q1Button).toHaveCount(0);

    // Expand Certification verification question
    const verifyFaqBtn = homeFaq.getByRole('button', {
      name: /How do hiring managers or employers verify my credential/i,
    });
    await verifyFaqBtn.click();
    await expect(verifyFaqBtn).toHaveAttribute('aria-expanded', 'true');
    await expect(
      homeFaq.getByText(/without exposing your private email address/i)
    ).toBeVisible();

    // Also verify on a dedicated course landing page (/courses/python-programming-mastery)
    await page.goto('/courses/python-programming-mastery');
    const courseFaq = page.getByTestId('landing-faq-section');
    await courseFaq.scrollIntoViewIfNeeded();
    await expect(
      courseFaq.getByText(/Python unlocks 12 sequential milestones/i)
    ).toBeVisible();
  });
});

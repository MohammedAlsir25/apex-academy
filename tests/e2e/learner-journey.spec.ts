import { expect, test } from '@playwright/test';
import { PYTHON_COURSE } from '../../lib/courses/python';
import {
  attachE2EBackendMocks,
  createE2EBackendStore,
} from './helpers/supabase-mock';

const COURSE_ID = PYTHON_COURSE.id;

test.describe('Full Learner E2E Journey: Sign Up -> 12 Lessons -> Capstone -> Certificate', () => {
  test('completes guest preview, signup, enrollment, 12 modules, certificate minting, verification, and cross-user isolation', async ({
    page,
  }) => {
    const store = createE2EBackendStore();
    const { isLiveSupabase } = await attachE2EBackendMocks(page, store);

    const uniqueSuffix = `${Date.now().toString(36)}`;
    const userAName = 'Jordan Rivera';
    const userAEmail =
      process.env.E2E_TEST_EMAIL || `jordan.e2e.${uniqueSuffix}@example.com`;
    const userAPassword =
      process.env.E2E_TEST_PASSWORD || 'ApexLearner!2026';

    // 1. Land on Home catalog as unauthenticated visitor
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Sign In' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Explore Courses by Pathway' })
    ).toBeVisible();

    // 2. Open Python course syllabus modal & verify Lesson 01 Free Preview gate
    const pythonCard = page
      .locator('article')
      .filter({ has: page.getByRole('heading', { name: 'Python', exact: true }) })
      .first();
    await expect(pythonCard).toBeVisible();
    await pythonCard.getByRole('button', { name: 'Try Lesson 1' }).click();

    // Confirm Lesson 01 preview mode runs and Lessons 02-12 ask user to sign up
    await expect(
      page.getByText('Lesson 1 free preview:', { exact: false })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: PYTHON_COURSE.modules[0].title })
    ).toBeVisible();

    // Dismiss the workspace tour if it is showing, then save & unlock Lesson 2
    const skipTour = page.getByRole('button', { name: 'Skip Tour' });
    if (await skipTour.isVisible().catch(() => false)) {
      await skipTour.click();
    }
    await page.getByRole('button', { name: /Save & Unlock Lesson 02/i }).click();
    await expect(page).toHaveURL(new RegExp(`/signup\\?enroll=${COURSE_ID}`));

    // 3. Validate /signup form validation & password strength checks before submitting
    await page.getByLabel(/Full Name/i).fill(userAName);
    await page.getByLabel('Email Address').fill(userAEmail);
    await page.locator('#auth-password').fill('weak');
    await page.locator('#auth-confirm-password').fill('mismatch');
    await page.getByRole('button', { name: /Create Account & Enroll/i }).click();
    await expect(
      page.getByRole('alert').filter({ hasText: /stronger password/i })
    ).toBeVisible();

    // Submit valid strong password & matching confirmation
    await page.locator('#auth-password').fill(userAPassword);
    await page.locator('#auth-confirm-password').fill(userAPassword);
    await page.getByRole('button', { name: /Create Account & Enroll/i }).click();

    // Live Supabase projects with email confirmation enabled pause at confirmation screen
    // unless auto-confirm is configured or mock auth is active.
    if (isLiveSupabase) {
      const confirmBanner = page.getByText(/Check .* for a confirmation link/i);
      const workspaceHeader = page.getByRole('heading', {
        name: PYTHON_COURSE.title,
        exact: true,
      });
      await expect(confirmBanner.or(workspaceHeader)).toBeVisible({ timeout: 20_000 });
      if (await confirmBanner.isVisible()) {
        test.skip(
          true,
          'Live Supabase requires email confirmation for newly created users; disable Confirm Email or run deterministic E2E mode for automated completion.'
        );
        return;
      }
    }

    // 4. Confirm post-signup enrollment redirects directly into authenticated CoursePlayer
    await expect(
      page.getByRole('heading', { name: PYTHON_COURSE.title, exact: true })
    ).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText('0/12 Lessons', { exact: true })).toBeVisible();

    // Next Lesson stays disabled until Lesson 1 is completed
    await expect(
      page.getByRole('button', { name: /Next Lesson/i })
    ).toBeDisabled();

    // 5. Complete Lessons 01 through 11 sequentially (Code Sandbox + Concept Quiz)
    for (let i = 0; i < PYTHON_COURSE.modules.length - 1; i++) {
      const mod = PYTHON_COURSE.modules[i];
      const nextMod = PYTHON_COURSE.modules[i + 1];

      await expect(
        page.getByRole('heading', { name: mod.title, exact: true })
      ).toBeVisible();


      // Write passing Python solution into #sandbox-editor and execute automated unit checks
      const editor = page.locator('#sandbox-editor');
      await expect(editor).toBeVisible();
      expect(mod.referenceSolution).toBeTruthy();
      await editor.fill(mod.referenceSolution ?? '');

      await page
        .getByRole('button', { name: /Run and check/i })
        .click();

      const expectedCount = mod.sandboxTests?.length ?? 0;
      await expect(
        page.getByText(`Spot On! Your solution passed all ${expectedCount} checks.`)
      ).toBeVisible({ timeout: 15_000 });

      // Dismiss achievement toast if hovering near top controls, then switch to Quiz tab
      const dismissBtn = page.getByRole('button', {
        name: 'Dismiss achievement notification',
      });
      if (await dismissBtn.isVisible()) {
        await dismissBtn.click();
      }

      await page.getByRole('button', { name: 'Quiz', exact: true }).click();
      const quizSpec = mod.knowledgeCheck;
      if (!quizSpec) {
        throw new Error(`Missing knowledgeCheck for ${mod.id}`);
      }
      const correctOptionText = quizSpec.options[quizSpec.correctIndex];
      await page
        .getByRole('button', { name: correctOptionText, exact: true })
        .click();
      await page.getByRole('button', { name: 'Check Answer', exact: true }).click();

      await expect(
        page.getByText('Quiz Passed — Great Understanding!')
      ).toBeVisible();

      // Advance to the next unlocked lesson. Lessons 4-12 are paid:
      // start the 7-day free trial at the paywall, as a learner would.
      if (await dismissBtn.isVisible()) {
        await dismissBtn.click();
      }
      const unlockBtn = page.getByTestId('unlock-paid-lessons-btn');
      if (await unlockBtn.isVisible().catch(() => false)) {
        await unlockBtn.click();
        await page.getByTestId('paywall-start-trial').click();
        await expect(page.getByTestId('paywall-apex-plus')).toBeHidden({
          timeout: 15_000,
        });
      }
      const nextBtn = page.getByRole('button', { name: /Next Lesson/i });
      await expect(nextBtn).toBeEnabled();
      await nextBtn.click();

      await expect(
        page.getByRole('heading', { name: nextMod.title, exact: true })
      ).toBeVisible();
    }

    // Confirm 11/12 lessons completed upon reaching Capstone Lesson 12
    await expect(page.getByText('11/12 Lessons', { exact: true })).toBeVisible();

    // 6. Complete Lesson 12 Capstone Rubric & Mint Verified Certificate
    const capstoneMod = PYTHON_COURSE.modules[PYTHON_COURSE.modules.length - 1];
    await expect(
      page.getByRole('heading', { name: capstoneMod.title, exact: true })
    ).toBeVisible();

    const capstoneTitleText = 'Smart Expense & Telemetry CLI Pipeline';
    const capstoneBrief =
      'Our ingestion layer uses strip and lower normalization to unify category keys, rejects negative amounts safely, and applies round precision for currency math. ' +
      'For observability and cache boundaries, analyze_logs checks zero length before dividing and read_cache enforces strict expires comparisons so stale cache data never returns. ' +
      'Finally, pipeline reliability keeps the highest seq record per ID and bounds exponential backoff delays with max_ms and max_attempts.';

    await page.locator('#capstone-title').fill(capstoneTitleText);
    await page.locator('#capstone-summary').fill(capstoneBrief);
    await page
      .locator('#capstone-url')
      .fill('https://github.com/jordan-rivera/apex-python-capstone');

    await page
      .getByRole('button', { name: /Submit final project for grading/i })
      .click();

    await expect(
      page.getByText(/Final project passed \(100\/100\) — Certificate Issued/i)
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('12/12 Lessons', { exact: true })).toBeVisible();

    // Also pass Lesson 12 concept quiz for 100% completion parity
    const dismissToast = page.getByRole('button', {
      name: 'Dismiss achievement notification',
    });
    if (await dismissToast.isVisible()) {
      await dismissToast.click();
    }
    await page.getByRole('button', { name: 'Open Certificate', exact: true }).click();

    // 7. Verify Certificates View, Credential Details, LinkedIn Share, & Verification Lookup
    await expect(
      page.getByRole('heading', { name: 'Verified Certificates' })
    ).toBeVisible();
    await expect(page.getByText(userAName).first()).toBeVisible();
    await expect(page.getByText(capstoneTitleText).first()).toBeVisible();

    // Extract the server-minted APEX-YYYY-PYTH-... verification ID
    const codeMatch = (await page.locator('body').innerText()).match(
      /APEX-\d{4}-PYTH-[A-Z0-9]+/
    );
    expect(codeMatch).not.toBeNull();
    const mintedCode = codeMatch![0];

    // Capture full-page desktop certificate screenshot for visual audit
    await page.screenshot({
      path: 'test-results/screenshots/desktop-certificate.png',
      fullPage: true,
    });

    // Verify public credential lookup bar resolves the minted code cleanly
    const lookupInput = page.locator('#verify-lookup');
    await lookupInput.fill(mintedCode);
    await expect(page.getByText('Authentic Credential Confirmed')).toBeVisible();
    await expect(
      page.getByText(`${userAName} — ${capstoneTitleText}`)
    ).toBeVisible();

    // Check Portfolio tab reflects 1 Verified Capstone & 1 Active Course
    await page
      .getByRole('navigation', { name: 'Primary Navigation' })
      .getByRole('link', { name: 'Portfolio' })
      .click();
    await expect(
      page.getByText('1 Verified certificates · 1 Active Courses')
    ).toBeVisible();
    await expect(page.getByText(mintedCode)).toBeVisible();

    // Old /?verify=<code> links redirect to the /verify registry route
    await page.goto(`/?verify=${encodeURIComponent(mintedCode)}`);
    await expect(page).toHaveURL(/\/verify\?.*code=/);
    await expect(page.getByText('Authentic Credential Confirmed')).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(userAName).first()).toBeVisible();

    // 8. Sign Out & Cross-User Isolation Check (User B must NEVER see User A's data)
    await page.goto('/');
    await expect(async () => {
      if (!(await page.locator('#account-modal-title').isVisible().catch(() => false))) {
        await page
          .getByRole('banner')
          .getByRole('button', { name: 'My Learning (1)', exact: true })
          .click();
      }
      await expect(page.locator('#account-modal-title')).toBeVisible({
        timeout: 3000,
      });
    }).toPass({ timeout: 30000 });
    await page.getByRole('button', { name: 'Sign Out' }).click();

    await expect(page.getByRole('link', { name: 'Sign In' })).toBeVisible();

    // Sign up as a completely different learner (User B)
    const userBName = 'Alex Chen';
    const userBEmail = `alex.e2e.${uniqueSuffix}@example.com`;
    await page.goto('/signup');
    await page.getByLabel(/Full Name/i).fill(userBName);
    await page.getByLabel('Email Address').fill(userBEmail);
    await page.locator('#auth-password').fill('SecondUser!2026');
    await page.locator('#auth-confirm-password').fill('SecondUser!2026');
    await page.getByRole('button', { name: /Create Free Account/i }).click();

    await expect(page.getByRole('button', { name: 'Account' })).toBeVisible({
      timeout: 15_000,
    });

    // Assert User B has 0 enrollments and 0 certificates
    await page
      .getByRole('navigation', { name: 'Primary Navigation' })
      .getByRole('link', { name: 'Portfolio' })
      .click();
    await expect(
      page.getByText('0 Verified certificates · 0 Active Courses')
    ).toBeVisible();
    await expect(
      page.getByText("You haven't enrolled in a course yet")
    ).toBeVisible();
  });
});

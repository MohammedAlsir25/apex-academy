# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: learner-journey.spec.ts >> Full Learner E2E Journey: Sign Up -> 12 Lessons -> Capstone -> Certificate >> completes guest preview, signup, enrollment, 12 modules, certificate minting, verification, and cross-user isolation
- Location: tests/e2e/learner-journey.spec.ts:11:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('alert')
Expected: visible
Error: strict mode violation: getByRole('alert') resolved to 2 elements:
    1) <div role="alert" class="mb-5 rounded-xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2.5 text-xs text-red-800">…</div> aka getByRole('alert').filter({ hasText: 'Choose a stronger password (8' })
    2) <div role="alert" aria-live="assertive" id="__next-route-announcer__">Create Account — Apex Academy</div> aka getByText('Create Account — Apex Academy')

Call log:
  - Expect "toBeVisible" getByRole('alert') with timeout 15000ms
  - waiting for getByRole('alert')

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - button "Open Next.js Dev Tools" [ref=e7] [cursor=pointer]
  - alert [ref=e11]: Create Account — Apex Academy
  - generic [ref=e12]:
    - generic [ref=e13]:
      - link "Apex Academy Home" [ref=e14] [cursor=pointer]:
        - /url: /
        - generic [ref=e21]:
          - generic [ref=e22]: APEX
          - generic [ref=e23]: ACADEMY
      - link "Back to Catalog" [ref=e24] [cursor=pointer]:
        - /url: /
    - main [ref=e28]:
      - generic [ref=e29]:
        - generic [ref=e30]:
          - generic [ref=e31]:
            - paragraph [ref=e32]: Account & Enrollment Access
            - heading "Build real systems. Own your proof." [level=1] [ref=e33]
            - paragraph [ref=e34]: Browsing the curriculum is always open. Sign in with Google, GitHub, or Email to enroll in courses, persist sandbox progress across devices, and mint employer-verifiable certificates.
            - generic [ref=e35]:
              - img "Python" [ref=e37]
              - generic [ref=e38]:
                - paragraph [ref=e39]: Enrolling in Course
                - paragraph [ref=e40]: Python
                - paragraph [ref=e41]: Engineering, AI & Automation · 12 Lessons
          - generic [ref=e42]:
            - generic [ref=e47]:
              - paragraph [ref=e48]: PKCE OAuth & HTTP-Cookie Sessions
              - paragraph [ref=e49]: Authentication codes exchange securely on the server with open-redirect protection and automatic token refresh.
            - generic [ref=e54]:
              - paragraph [ref=e55]: Row-Level Data Isolation
              - paragraph [ref=e56]: Your enrollments, code drafts, and mentor rubrics are protected per-user in Supabase PostgreSQL and isolated on sign-out.
            - generic [ref=e61]:
              - paragraph [ref=e62]: Zero-PII Public Verification
              - paragraph [ref=e63]: Issued certificates can be verified publicly by credential ID without exposing your private email address.
        - generic [ref=e64]:
          - generic [ref=e65]:
            - link "Sign In" [ref=e66] [cursor=pointer]:
              - /url: /signin?enroll=python-programming-mastery
            - link "Create Account" [ref=e67] [cursor=pointer]:
              - /url: /signup?enroll=python-programming-mastery
          - heading "Create your learner account" [level=2] [ref=e68]
          - paragraph [ref=e69]: Create a free account to enroll in capstone courses, save code drafts, and earn verified credentials.
          - generic [ref=e70]:
            - button "Continue with Google" [ref=e71] [cursor=pointer]
            - button "Continue with GitHub" [ref=e78] [cursor=pointer]
          - generic [ref=e83]: or continue with email
          - alert [ref=e87]:
            - paragraph [ref=e91]: Choose a stronger password (8+ characters with mixed letters and numbers).
          - generic [ref=e92]:
            - generic [ref=e93]:
              - generic [ref=e94]: Full Name (Printed on Certificates)
              - textbox "Full Name (Printed on Certificates)" [ref=e96]:
                - /placeholder: e.g. Jordan Rivera
                - text: Jordan Rivera
            - generic [ref=e97]:
              - generic [ref=e98]: Email Address
              - textbox "Email Address" [ref=e100]:
                - /placeholder: you@example.com
                - text: jordan.e2e.mx0ync5b@example.com
            - generic [ref=e101]:
              - generic [ref=e102]: Password
              - generic [ref=e104]:
                - textbox "Password" [ref=e105]:
                  - /placeholder: Minimum 8 characters
                  - text: weak
                - button "Show password" [ref=e106] [cursor=pointer]
              - generic [ref=e110]:
                - generic [ref=e111]: Too short
                - paragraph [ref=e117]: Use 8+ characters with uppercase, lowercase, and a number or symbol.
            - generic [ref=e118]:
              - generic [ref=e119]: Confirm Password
              - textbox "Confirm Password" [ref=e121]:
                - /placeholder: Re-enter your password
                - text: mismatch
            - button "Create Account & Enroll" [active] [ref=e122] [cursor=pointer]
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test';
  2   | import { PYTHON_COURSE } from '../../lib/courses/python';
  3   | import {
  4   |   attachE2EBackendMocks,
  5   |   createE2EBackendStore,
  6   | } from './helpers/supabase-mock';
  7   | 
  8   | const COURSE_ID = PYTHON_COURSE.id;
  9   | 
  10  | test.describe('Full Learner E2E Journey: Sign Up -> 12 Lessons -> Capstone -> Certificate', () => {
  11  |   test('completes guest preview, signup, enrollment, 12 modules, certificate minting, verification, and cross-user isolation', async ({
  12  |     page,
  13  |   }) => {
  14  |     const store = createE2EBackendStore();
  15  |     const { isLiveSupabase } = await attachE2EBackendMocks(page, store);
  16  | 
  17  |     const uniqueSuffix = `${Date.now().toString(36)}`;
  18  |     const userAName = 'Jordan Rivera';
  19  |     const userAEmail =
  20  |       process.env.E2E_TEST_EMAIL || `jordan.e2e.${uniqueSuffix}@example.com`;
  21  |     const userAPassword =
  22  |       process.env.E2E_TEST_PASSWORD || 'ApexLearner!2026';
  23  | 
  24  |     // 1. Land on Home catalog as unauthenticated visitor
  25  |     await page.goto('/');
  26  |     await expect(page.getByRole('link', { name: 'Sign In' })).toBeVisible();
  27  |     await expect(
  28  |       page.getByRole('heading', { name: 'Capstone-Driven Courses' })
  29  |     ).toBeVisible();
  30  | 
  31  |     // 2. Open Python course syllabus modal & verify Lesson 01 Free Preview gate
  32  |     const pythonCard = page
  33  |       .locator('article')
  34  |       .filter({ has: page.getByRole('heading', { name: 'Python', exact: true }) })
  35  |       .first();
  36  |     await expect(pythonCard).toBeVisible();
  37  |     await pythonCard.getByRole('button', { name: 'Syllabus' }).click();
  38  | 
  39  |     await expect(
  40  |       page.locator('#course-detail-title')
  41  |     ).toHaveText('Python');
  42  |     await page.getByRole('dialog').getByRole('button', { name: 'Try Lesson 1 Free' }).click();
  43  | 
  44  |     // Confirm Lesson 01 preview mode runs and Lessons 02-12 ask user to sign up
  45  |     await expect(
  46  |       page.getByText('Free Lesson 01 Preview:', { exact: false })
  47  |     ).toBeVisible();
  48  |     await expect(
  49  |       page.getByRole('heading', { name: PYTHON_COURSE.modules[0].title })
  50  |     ).toBeVisible();
  51  | 
  52  |     // Click "Save & Unlock Lesson 02" -> navigates to /signup?enroll=python-programming-mastery
  53  |     await page.getByRole('button', { name: /Save & Unlock Lesson 02/i }).click();
  54  |     await expect(page).toHaveURL(new RegExp(`/signup\\?enroll=${COURSE_ID}`));
  55  | 
  56  |     // 3. Validate /signup form validation & password strength checks before submitting
  57  |     await page.getByLabel(/Full Name/i).fill(userAName);
  58  |     await page.getByLabel('Email Address').fill(userAEmail);
  59  |     await page.locator('#auth-password').fill('weak');
  60  |     await page.locator('#auth-confirm-password').fill('mismatch');
  61  |     await page.getByRole('button', { name: /Create Account & Enroll/i }).click();
> 62  |     await expect(page.getByRole('alert')).toBeVisible();
      |                                           ^ Error: expect(locator).toBeVisible() failed
  63  | 
  64  |     // Submit valid strong password & matching confirmation
  65  |     await page.locator('#auth-password').fill(userAPassword);
  66  |     await page.locator('#auth-confirm-password').fill(userAPassword);
  67  |     await page.getByRole('button', { name: /Create Account & Enroll/i }).click();
  68  | 
  69  |     // Live Supabase projects with email confirmation enabled pause at confirmation screen
  70  |     // unless auto-confirm is configured or mock auth is active.
  71  |     if (isLiveSupabase) {
  72  |       const confirmBanner = page.getByText(/Check .* for a confirmation link/i);
  73  |       const workspaceHeader = page.getByRole('heading', {
  74  |         name: PYTHON_COURSE.title,
  75  |         exact: true,
  76  |       });
  77  |       await expect(confirmBanner.or(workspaceHeader)).toBeVisible({ timeout: 20_000 });
  78  |       if (await confirmBanner.isVisible()) {
  79  |         test.skip(
  80  |           true,
  81  |           'Live Supabase requires email confirmation for newly created users; disable Confirm Email or run deterministic E2E mode for automated completion.'
  82  |         );
  83  |         return;
  84  |       }
  85  |     }
  86  | 
  87  |     // 4. Confirm post-signup enrollment redirects directly into authenticated CoursePlayer
  88  |     await expect(
  89  |       page.getByRole('heading', { name: PYTHON_COURSE.title, exact: true })
  90  |     ).toBeVisible({ timeout: 20_000 });
  91  |     await expect(page.getByText('0/12 Lessons')).toBeVisible();
  92  | 
  93  |     // Verify Lesson 02 starts locked before Lesson 01 is completed
  94  |     const lesson2Button = page
  95  |       .locator('aside button')
  96  |       .filter({ hasText: 'Lesson 02' })
  97  |       .first();
  98  |     await expect(lesson2Button).toBeDisabled().catch(async () => {
  99  |       await expect(lesson2Button).toHaveAttribute('aria-disabled', 'true');
  100 |     });
  101 | 
  102 |     // 5. Complete Lessons 01 through 11 sequentially (Code Sandbox + Concept Quiz)
  103 |     for (let i = 0; i < PYTHON_COURSE.modules.length - 1; i++) {
  104 |       const mod = PYTHON_COURSE.modules[i];
  105 |       const nextMod = PYTHON_COURSE.modules[i + 1];
  106 | 
  107 |       await expect(
  108 |         page.getByRole('heading', { name: mod.title, exact: true })
  109 |       ).toBeVisible();
  110 | 
  111 |       // Confirm sequential lock on future lessons during Lesson 01
  112 |       if (i === 0) {
  113 |         const lesson3Btn = page
  114 |           .locator('aside button')
  115 |           .filter({ hasText: 'Lesson 03' })
  116 |           .first();
  117 |         await expect(lesson3Btn).toHaveAttribute('aria-disabled', 'true');
  118 |       }
  119 | 
  120 |       // Write passing Python solution into #sandbox-editor and execute automated unit checks
  121 |       const editor = page.locator('#sandbox-editor');
  122 |       await expect(editor).toBeVisible();
  123 |       expect(mod.referenceSolution).toBeTruthy();
  124 |       await editor.fill(mod.referenceSolution ?? '');
  125 | 
  126 |       await page
  127 |         .getByRole('button', { name: /Run & Verify Milestone/i })
  128 |         .click();
  129 | 
  130 |       const expectedCount = mod.sandboxTests?.length ?? 0;
  131 |       await expect(
  132 |         page.getByText(`Spot On! Your solution passed all ${expectedCount} checks.`)
  133 |       ).toBeVisible({ timeout: 15_000 });
  134 | 
  135 |       // Dismiss achievement toast if hovering near top controls, then switch to Quiz tab
  136 |       const dismissBtn = page.getByRole('button', {
  137 |         name: 'Dismiss achievement notification',
  138 |       });
  139 |       if (await dismissBtn.isVisible()) {
  140 |         await dismissBtn.click();
  141 |       }
  142 | 
  143 |       await page.getByRole('button', { name: 'Quiz', exact: true }).click();
  144 |       const quizSpec = mod.knowledgeCheck;
  145 |       if (!quizSpec) {
  146 |         throw new Error(`Missing knowledgeCheck for ${mod.id}`);
  147 |       }
  148 |       const correctOptionText = quizSpec.options[quizSpec.correctIndex];
  149 |       await page
  150 |         .getByRole('button', { name: correctOptionText, exact: true })
  151 |         .click();
  152 |       await page.getByRole('button', { name: 'Check Answer', exact: true }).click();
  153 | 
  154 |       await expect(
  155 |         page.getByText('Quiz Passed — Great Understanding!')
  156 |       ).toBeVisible();
  157 | 
  158 |       // Advance to the next unlocked lesson
  159 |       if (await dismissBtn.isVisible()) {
  160 |         await dismissBtn.click();
  161 |       }
  162 |       const nextBtn = page.getByRole('button', { name: /Next Lesson/i });
```
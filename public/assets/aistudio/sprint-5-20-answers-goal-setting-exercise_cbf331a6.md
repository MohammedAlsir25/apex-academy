# Sprint 5 — 20 Answers Goal-Setting Exercise

**Goal:** Add the 20 Answers exercise as a lead magnet: one specific career question, 20 written answers, choose the strongest, get a course recommendation and a saved plan.

**Tickets in order:** APEX-27, APEX-28, APEX-29

**Before you start, you must provide/decide:** Approve the target roles/pathways list used in the exercise and where saved plans/emails go. No income or millionaire framing anywhere.

**Sprint done when:** Exercise completable on mobile with autosave and progress, results screen recommends a course and starts free Lesson 1, plan can be exported or saved, entry points are secondary to the free-lesson CTA, and funnel analytics events fire.

---

## Step 1 — Plan mode prompt (send this first)

```text
You are working on Apex Academy (https://apexacademy-app.vercel.app). This is Sprint 5: 20 Answers Goal-Setting Exercise.
Goal: Add the 20 Answers exercise as a lead magnet: one specific career question, 20 written answers, choose the strongest, get a course recommendation and a saved plan.
Tickets, in order: APEX-27, APEX-28, APEX-29. The full ticket text is included below this prompt.

PLAN MODE — do not write or change any code yet.
1. Read the codebase and find the files each ticket touches.
2. Give me the implementation order and explain any dependencies or conflicts between these tickets.
3. Flag anything unclear, risky, or that needs a decision or content from me. Do not invent prices, testimonials, reviews, credentials, legal details or outcomes.
4. Tell me how you will verify each ticket's acceptance criteria, including mobile widths 320px, 375px, 393px and 430px where relevant.
Wait for my approval before building.
```

## Step 2 — Build mode prompt (send after approving the plan)

```text
Approved. Now BUILD Sprint 5 — 20 Answers Goal-Setting Exercise — implementing these tickets in this exact order: APEX-27, APEX-28, APEX-29.

Rules:
- Implement ONE ticket at a time. Finish it, verify it against its acceptance criteria, and checkpoint/commit before starting the next ticket.
- Stay inside each ticket's scope. Do not refactor unrelated code, do not start tickets from later sprints, and do not change prices, claims or copy beyond what the ticket says.
- Never invent testimonials, review counts, ratings, salary figures, credentials, legal details or outcomes. If content or a decision is missing, stop and ask me.
- Do not mention Jordan Belfort, 'Three Tens', millionaires or income guarantees anywhere in public copy.
- Custom domain work is out of scope.
- Verify on mobile widths 320px, 375px, 393px and 430px, plus desktop, where the ticket affects layout.
- After each ticket, report: ticket ID, what changed, files changed, and how each acceptance criterion was verified. If a criterion cannot be met, say so plainly instead of marking it done.
- At the end, check the whole sprint against this definition of done: Exercise completable on mobile with autosave and progress, results screen recommends a course and starts free Lesson 1, plan can be exported or saved, entry points are secondary to the free-lesson CTA, and funnel analytics events fire.
```

---

## Tickets

## APEX-27: Build the "20 Answers" interactive exercise (MVP)

- **Priority:** P1
- **Type:** Feature / lead magnet
- **Labels:** `feature`, `lead-magnet`, `onboarding`, `mobile`
- **Effort:** M
- **Depends on:** APEX-06, APEX-08 (mobile rendering fixes)

**Problem**
Visitors who are not ready to subscribe have nothing to do except leave. A short, genuinely useful goal-setting exercise gives them a reason to engage, clarifies their target role, and creates a natural bridge into a course.

**Task**
Build a standalone page (e.g. `/20-answers`) plus an entry point from the homepage and career pathway pages:

1. Visitor selects a target role/pathway and a timeframe (3, 6 or 12 months).
2. The page poses one specific question based on those choices, e.g. "What could you learn and build in the next 12 months to move towards becoming a data analyst?"
3. Visitor writes 20 answers, one per field, with a progress indicator (e.g. 7/20).
4. Encouragement copy reflects the difficulty curve: early answers are expected to be obvious; the later ones are where it gets interesting. Offer category hints only (skills, projects, people to learn from, portfolio pieces, applications, habits) — do not auto-write answers for the visitor in the MVP.
5. Answers are saved locally as they type so a refresh or accidental navigation does not lose work.
6. On completion, the visitor picks their single strongest answer.

**Acceptance criteria**
- [ ] Exercise is completable on mobile at 320–430px widths with no clipped or covered fields
- [ ] Question updates from the selected role and timeframe
- [ ] Progress (n/20) is always visible; completion requires 20 non-empty answers
- [ ] Draft answers survive a page refresh
- [ ] Category hints are available without auto-generating answers
- [ ] No income, millionaire or job-outcome guarantee appears anywhere in the flow
- [ ] Visitor can edit earlier answers before finishing

---


---

## APEX-28: Turn the chosen answer into a course recommendation and saved plan

- **Priority:** P1
- **Type:** Feature / conversion
- **Labels:** `feature`, `conversion`, `onboarding`, `email-capture`
- **Effort:** M
- **Depends on:** APEX-12, APEX-13, APEX-27

**Problem**
An exercise that ends with "nice list" wastes the intent it created. The chosen answer should become a concrete next step inside Apex Academy.

**Task**
After completion, show a results screen: the visitor's chosen answer, the recommended course/pathway matched to their target role, what they will ship by Lesson 12, and a primary CTA into free Lesson 1. Offer to email/save the full 20-answer plan (export as PDF or Markdown) in exchange for an email address or account signup, preserving the answers in their account.

**Acceptance criteria**
- [ ] Results screen shows chosen answer, recommended course and Lesson 12 artefact
- [ ] Primary CTA starts the recommended course's free Lesson 1
- [ ] Visitor can download/export their 20 answers without signing up
- [ ] Saving by email/account preserves answers and chosen answer in the account
- [ ] Email capture copy states exactly what will be sent and how often
- [ ] Answers are private by default and never published without explicit consent

---


---

## APEX-29: Placement, copy and measurement for the exercise

- **Priority:** P2
- **Type:** Content / analytics
- **Labels:** `content`, `analytics`, `homepage`, `conversion`
- **Effort:** S–M
- **Depends on:** APEX-26, APEX-27, APEX-28

**Problem**
Without deliberate placement and measurement, the exercise will either cannibalise the free-lesson CTA or sit unused.

**Task**
Place the exercise as a secondary homepage entry point (below product proof, never above the free-lesson CTA), on career pathway pages, and in post-signup onboarding as a goal-setting step. Write plain, anti-hype copy around it. Instrument the funnel and review after two weeks.

Suggested copy direction:
- Heading: "Not sure where to start? Write your way there."
- Subcopy: "Answer one question 20 different ways. The first few will be obvious — the last few are usually the ones worth building a plan around."
- CTA: "Start the 20 Answers exercise"

**Acceptance criteria**
- [ ] Exercise is linked from homepage (secondary position), pathway pages and onboarding
- [ ] Copy contains no earnings or outcome guarantees
- [ ] Analytics events fire for: exercise started, answer 10 reached, 20 completed, answer chosen, plan saved/emailed, Lesson 1 started from results
- [ ] Completion and Lesson-1-start rates are reviewable by traffic source
- [ ] A decision point is set: keep, move or remove the homepage entry point based on measured completion and conversion


---

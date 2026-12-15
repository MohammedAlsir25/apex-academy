# Sprint 4 — Product Proof & Homepage Flow

**Goal:** Prove the product outcome before the paywall, fix catalogue search, add the save-progress moment, and reorder the homepage so product, seller and company proof all appear before pricing.

**Tickets in order:** APEX-19, APEX-23, APEX-10, APEX-12, APEX-26

**Before you start, you must provide/decide:** Provide or approve one real sample capstone (brief, code/repo, case study, rubric scoresheet), clearly labelled as a sample. Decide where saved-progress accounts are stored if auth does not exist yet.

**Sprint done when:** Sample capstone and rubric reachable within two clicks of the homepage, catalogue search returns relevant results with matching counts, Lesson 1 completion prompts save-progress without losing work, and homepage order is hero → how it works → sample capstone → instructor → trust/guarantee → pricing → FAQ.

---

## Step 1 — Plan mode prompt (send this first)

```text
You are working on Apex Academy (https://apexacademy-app.vercel.app). This is Sprint 4: Product Proof & Homepage Flow.
Goal: Prove the product outcome before the paywall, fix catalogue search, add the save-progress moment, and reorder the homepage so product, seller and company proof all appear before pricing.
Tickets, in order: APEX-19, APEX-23, APEX-10, APEX-12, APEX-26. The full ticket text is included below this prompt.

PLAN MODE — do not write or change any code yet.
1. Read the codebase and find the files each ticket touches.
2. Give me the implementation order and explain any dependencies or conflicts between these tickets.
3. Flag anything unclear, risky, or that needs a decision or content from me. Do not invent prices, testimonials, reviews, credentials, legal details or outcomes.
4. Tell me how you will verify each ticket's acceptance criteria, including mobile widths 320px, 375px, 393px and 430px where relevant.
Wait for my approval before building.
```

## Step 2 — Build mode prompt (send after approving the plan)

```text
Approved. Now BUILD Sprint 4 — Product Proof & Homepage Flow — implementing these tickets in this exact order: APEX-19, APEX-23, APEX-10, APEX-12, APEX-26.

Rules:
- Implement ONE ticket at a time. Finish it, verify it against its acceptance criteria, and checkpoint/commit before starting the next ticket.
- Stay inside each ticket's scope. Do not refactor unrelated code, do not start tickets from later sprints, and do not change prices, claims or copy beyond what the ticket says.
- Never invent testimonials, review counts, ratings, salary figures, credentials, legal details or outcomes. If content or a decision is missing, stop and ask me.
- Do not mention Jordan Belfort, 'Three Tens', millionaires or income guarantees anywhere in public copy.
- Custom domain work is out of scope.
- Verify on mobile widths 320px, 375px, 393px and 430px, plus desktop, where the ticket affects layout.
- After each ticket, report: ticket ID, what changed, files changed, and how each acceptance criterion was verified. If a criterion cannot be met, say so plainly instead of marking it done.
- At the end, check the whole sprint against this definition of done: Sample capstone and rubric reachable within two clicks of the homepage, catalogue search returns relevant results with matching counts, Lesson 1 completion prompts save-progress without losing work, and homepage order is hero → how it works → sample capstone → instructor → trust/guarantee → pricing → FAQ.
```

---

## Tickets

## APEX-19: Show a real sample capstone and rubric

- **Priority:** P2
- **Type:** Content / conversion
- **Labels:** `content`, `conversion`, `capstone`
- **Effort:** M

**Problem**
The capstone + 100-point rubric (≥80 to pass) is a credible differentiator, but visitors mostly see claims about it rather than the artefact itself.

**Task**
Publish one complete sample capstone: brief, code/repo, case-study write-up, rubric scoresheet and sample verification page (labelled sample per APEX-02).

**Acceptance criteria**
- [ ] Sample capstone is reachable from homepage and at least one course page
- [ ] Rubric criteria and scoring are visible, not just the total
- [ ] Sample is clearly labelled as a sample everywhere

---


---

## APEX-23: Product certainty — prove the outcome before the paywall

- **Priority:** P1
- **Type:** Conversion / content
- **Labels:** `conversion`, `trust`, `homepage`, `capstone`
- **Effort:** M
- **Depends on:** APEX-11, APEX-19

**Problem**
The product is the strongest of the three certainties, but proof is buried under subscription claims. A visitor should be able to verify "this will get me the result" without paying or signing up.

**Task**
Build a product-proof path on the homepage: free Lesson 1 entry, a real sample capstone with rubric scoresheet, and a clear "what you will ship by Lesson 12" outcome per course. Show before/after (starting point vs finished artefact) where possible.

**Acceptance criteria**
- [ ] Hero primary CTA enters a working free lesson with no account wall (APEX-11)
- [ ] Sample capstone, case study and rubric are reachable within two clicks of the homepage (APEX-19)
- [ ] Every course page states the concrete artefact the student ships, not only topics covered
- [ ] No product outcome is claimed that the sample capstone and syllabus do not demonstrate

---


---

## APEX-10: Fix catalogue search and result counts

- **Priority:** P1
- **Type:** Bug / UX
- **Labels:** `bug`, `search`, `catalogue`
- **Effort:** M

**Problem**
Searching "SQL" returned 6 courses including Full-Stack, Cybersecurity, Excel and IT Support, and the on-screen "Showing 6 courses" disagreed with the page's own "Showing 9" text.

**Task**
Search should match course title, skills and description with sensible ranking (exact title matches first). All counts on the page must come from the same result set.

**Acceptance criteria**
- [ ] Searching "SQL" returns SQL-related courses first and excludes unrelated courses
- [ ] "Showing X courses" matches the number of cards rendered, everywhere it appears
- [ ] Empty search shows a helpful empty state with a reset action
- [ ] Search + category filter combine correctly

---


---

## APEX-12: Save-progress prompt after Lesson 1

- **Priority:** P1
- **Type:** Conversion / onboarding
- **Labels:** `conversion`, `onboarding`, `auth`
- **Effort:** M

**Problem**
A visitor can complete free lesson work with no natural moment to create an account and keep their progress.

**Task**
After Lesson 1 completion (or first passed test), prompt the user to save progress with email/social signup, preserving their work.

**Acceptance criteria**
- [ ] Prompt appears after a genuine achievement moment, not immediately on load
- [ ] Signup preserves lesson progress and sandbox code
- [ ] Dismissing the prompt lets the user keep exploring free lessons
- [ ] Prompt does not reappear repeatedly in the same session after dismissal


---

## APEX-26: Homepage order and FAQ audit against the three certainties

- **Priority:** P1
- **Type:** UX / content
- **Labels:** `ux`, `content`, `homepage`, `faq`
- **Effort:** S–M
- **Depends on:** APEX-23, APEX-24, APEX-25

**Problem**
Homepage sections currently sell the product repeatedly while seller and company proof is missing or scattered, so objections in those two areas are never answered before pricing.

**Task**
Reorder the homepage to answer the three certainties in sequence, then audit the FAQ so each certainty has its objections covered.

Suggested order: hero with free-lesson CTA → how it works → sample capstone/rubric → meet the instructor → trust and guarantee → pricing → FAQ.

FAQ coverage to include:
- Product: "What will I actually build?", "What level do I need to start?", "How is the capstone graded?"
- Seller: "Who teaches this?", "How do I get help when I'm stuck?"
- Company: "What if it isn't for me?", "How does the trial/guarantee/cancellation work?", "How do employers verify my certificate?"

**Acceptance criteria**
- [ ] Homepage follows the agreed section order on mobile and desktop
- [ ] Product, seller and company proof all appear before pricing
- [ ] FAQ answers at least the questions listed above, in plain language
- [ ] Every FAQ answer matches the relevant policy/pricing page wording
- [ ] A first-time visitor can answer "what is it, who teaches it, and can I trust this company?" from the homepage alone

---


---

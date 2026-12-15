# Sprint 6 — Polish, Accessibility, SEO & Final QA

**Goal:** Final quality pass: accessibility, search/social metadata, and a full end-to-end journey test on a real phone.

**Tickets in order:** APEX-20, APEX-21, APEX-22

**Before you start, you must provide/decide:** A real phone for the final journey test, and approval of page titles/descriptions and share images.

**Sprint done when:** WCAG AA contrast and focus states, unique metadata and working share previews, sitemap present, and the full journey homepage → catalogue → course → free lesson → save progress → pricing → checkout → registry completes on a real phone with screenshots.

---

## Step 1 — Plan mode prompt (send this first)

```text
You are working on Apex Academy (https://apexacademy-app.vercel.app). This is Sprint 6: Polish, Accessibility, SEO & Final QA.
Goal: Final quality pass: accessibility, search/social metadata, and a full end-to-end journey test on a real phone.
Tickets, in order: APEX-20, APEX-21, APEX-22. The full ticket text is included below this prompt.

PLAN MODE — do not write or change any code yet.
1. Read the codebase and find the files each ticket touches.
2. Give me the implementation order and explain any dependencies or conflicts between these tickets.
3. Flag anything unclear, risky, or that needs a decision or content from me. Do not invent prices, testimonials, reviews, credentials, legal details or outcomes.
4. Tell me how you will verify each ticket's acceptance criteria, including mobile widths 320px, 375px, 393px and 430px where relevant.
Wait for my approval before building.
```

## Step 2 — Build mode prompt (send after approving the plan)

```text
Approved. Now BUILD Sprint 6 — Polish, Accessibility, SEO & Final QA — implementing these tickets in this exact order: APEX-20, APEX-21, APEX-22.

Rules:
- Implement ONE ticket at a time. Finish it, verify it against its acceptance criteria, and checkpoint/commit before starting the next ticket.
- Stay inside each ticket's scope. Do not refactor unrelated code, do not start tickets from later sprints, and do not change prices, claims or copy beyond what the ticket says.
- Never invent testimonials, review counts, ratings, salary figures, credentials, legal details or outcomes. If content or a decision is missing, stop and ask me.
- Do not mention Jordan Belfort, 'Three Tens', millionaires or income guarantees anywhere in public copy.
- Custom domain work is out of scope.
- Verify on mobile widths 320px, 375px, 393px and 430px, plus desktop, where the ticket affects layout.
- After each ticket, report: ticket ID, what changed, files changed, and how each acceptance criterion was verified. If a criterion cannot be met, say so plainly instead of marking it done.
- At the end, check the whole sprint against this definition of done: WCAG AA contrast and focus states, unique metadata and working share previews, sitemap present, and the full journey homepage → catalogue → course → free lesson → save progress → pricing → checkout → registry completes on a real phone with screenshots.
```

---

## Tickets

## APEX-20: Accessibility pass

- **Priority:** P2
- **Type:** Accessibility
- **Labels:** `a11y`, `mobile`
- **Effort:** M

**Problem**
Hero and filter-bar contrast failures, small low-contrast grey text, truncated labels and horizontal carousels hiding content.

**Task**
Run an accessibility audit (contrast, focus states, tap targets, labels, carousel alternatives) and fix AA failures.

**Acceptance criteria**
- [ ] All text meets WCAG AA contrast
- [ ] Every interactive element has a visible keyboard focus state
- [ ] Tap targets are at least 44×44px on mobile
- [ ] Carousel content is reachable without swipe gestures
- [ ] Images have meaningful alt text; decorative images are marked decorative

---


---

## APEX-21: SEO and social-share metadata per page

- **Priority:** P2
- **Type:** SEO
- **Labels:** `seo`, `metadata`
- **Effort:** S–M

**Problem**
Course pages need unique titles, descriptions and share images so links shared on LinkedIn/X/WhatsApp look credible.

**Task**
Add unique title, meta description, Open Graph/Twitter tags and a share image for homepage, catalogue, each course, pricing and certificates.

**Acceptance criteria**
- [ ] Every public page has a unique title and meta description
- [ ] Shared links render a correct preview card on LinkedIn, X and WhatsApp
- [ ] Sitemap exists and lists all public pages
- [ ] Admin/app-only routes are excluded from indexing

---


---

## APEX-22: End-to-end journey QA on a real phone

- **Priority:** P2
- **Type:** QA
- **Labels:** `qa`, `mobile`, `e2e`
- **Effort:** S

**Problem**
Several issues above (hero, images, filters, sticky elements) only appear at real mobile sizes.

**Task**
Test the full journey on a physical phone and at 320/375/393/430px widths: homepage → catalogue search/filter → course page → free Lesson 1 → save progress → pricing → checkout (stop before paying) → certificate registry.

**Acceptance criteria**
- [ ] Full journey completes with no dead ends, overlaps or unreadable text
- [ ] Checkout shows correct plan, price, currency and trial terms
- [ ] Screenshots of each step attached to the ticket
- [ ] Any new issues found are filed as separate tickets

---


---

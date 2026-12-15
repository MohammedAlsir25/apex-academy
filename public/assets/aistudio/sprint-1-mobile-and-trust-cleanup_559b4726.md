# Sprint 1 — Mobile & Trust Cleanup

**Goal:** Fix the broken first impression on mobile and remove the claims that contradict each other. After this sprint the site should look finished and honest, even before new pages are added.

**Tickets in order:** APEX-06, APEX-07, APEX-08, APEX-04, APEX-09, APEX-01, APEX-02, APEX-03

**Before you start, you must provide/decide:** Decide: remove the review/testimonial/salary claims, or provide real evidence for any you want to keep. Default if unsure: remove them.

**Sprint done when:** Homepage hero readable on mobile, no placeholder images or black filter bar, no Admin Console link, course cards clickable, and no review/outcome/salary claim that contradicts the empty certificate registry.

---

## Step 1 — Plan mode prompt (send this first)

```text
You are working on Apex Academy (https://apexacademy-app.vercel.app). This is Sprint 1: Mobile & Trust Cleanup.
Goal: Fix the broken first impression on mobile and remove the claims that contradict each other. After this sprint the site should look finished and honest, even before new pages are added.
Tickets, in order: APEX-06, APEX-07, APEX-08, APEX-04, APEX-09, APEX-01, APEX-02, APEX-03. The full ticket text is included below this prompt.

PLAN MODE — do not write or change any code yet.
1. Read the codebase and find the files each ticket touches.
2. Give me the implementation order and explain any dependencies or conflicts between these tickets.
3. Flag anything unclear, risky, or that needs a decision or content from me. Do not invent prices, testimonials, reviews, credentials, legal details or outcomes.
4. Tell me how you will verify each ticket's acceptance criteria, including mobile widths 320px, 375px, 393px and 430px where relevant.
Wait for my approval before building.
```

## Step 2 — Build mode prompt (send after approving the plan)

```text
Approved. Now BUILD Sprint 1 — Mobile & Trust Cleanup — implementing these tickets in this exact order: APEX-06, APEX-07, APEX-08, APEX-04, APEX-09, APEX-01, APEX-02, APEX-03.

Rules:
- Implement ONE ticket at a time. Finish it, verify it against its acceptance criteria, and checkpoint/commit before starting the next ticket.
- Stay inside each ticket's scope. Do not refactor unrelated code, do not start tickets from later sprints, and do not change prices, claims or copy beyond what the ticket says.
- Never invent testimonials, review counts, ratings, salary figures, credentials, legal details or outcomes. If content or a decision is missing, stop and ask me.
- Do not mention Jordan Belfort, 'Three Tens', millionaires or income guarantees anywhere in public copy.
- Custom domain work is out of scope.
- Verify on mobile widths 320px, 375px, 393px and 430px, plus desktop, where the ticket affects layout.
- After each ticket, report: ticket ID, what changed, files changed, and how each acceptance criterion was verified. If a criterion cannot be met, say so plainly instead of marking it done.
- At the end, check the whole sprint against this definition of done: Homepage hero readable on mobile, no placeholder images or black filter bar, no Admin Console link, course cards clickable, and no review/outcome/salary claim that contradicts the empty certificate registry.
```

---

## Tickets

## APEX-06: Fix mobile hero

- **Priority:** P0
- **Type:** Bug / responsive
- **Labels:** `bug`, `mobile`, `homepage`, `hero`
- **Effort:** S–M

**Problem**
At ~393px wide, the second headline line ("portfolio in weeks") is invisible, the eyebrow pill does not show, and body text renders near-black on a blue/black shape, making the first screen effectively unreadable.

**Task**
Fix hero layout, clipping and contrast at mobile widths. Test at 320px, 375px, 393px and 430px.

**Acceptance criteria**
- [ ] Full headline is visible at all tested widths
- [ ] Eyebrow pill renders or is intentionally hidden by design
- [ ] Body text meets WCAG AA contrast (4.5:1) against its background
- [ ] Primary CTA is visible without horizontal scrolling
- [ ] No overlapping or clipped elements in the hero

---


---

## APEX-07: Fix course card images and catalogue filter bar

- **Priority:** P0
- **Type:** Bug / responsive
- **Labels:** `bug`, `mobile`, `catalogue`, `images`
- **Effort:** S–M

**Problem**
Course-card images render as large black/grey placeholder rectangles with alt text visible. The catalogue category-filter row renders as a black bar with invisible labels.

**Task**
Fix image loading/fallbacks and filter-bar styling. Add a designed fallback (gradient + icon) so a missing image never looks broken.

**Acceptance criteria**
- [ ] Every course card shows a real image or a designed fallback
- [ ] No alt text is visible as page content
- [ ] Filter labels are readable and tappable on mobile
- [ ] Selected filter state is visually obvious

---


---

## APEX-08: Fix sticky header, sticky CTA and truncated labels

- **Priority:** P0
- **Type:** Bug / responsive
- **Labels:** `bug`, `mobile`, `navigation`
- **Effort:** S

**Problem**
The sticky header is translucent so page text ghosts through behind the logo. The sticky bottom CTA covers content. Lesson step pills truncate ("Re… / Pas… / Ver…").

**Task**
Give the header a solid background (or proper blur + contrast), add bottom padding so content is never hidden behind the sticky CTA, and let step pills wrap or scroll cleanly.

**Acceptance criteria**
- [ ] Header text/logo is readable over any page content
- [ ] Last item on every page can be scrolled fully clear of the sticky CTA
- [ ] Lesson step labels are fully readable or replaced with clear icons + labels
- [ ] No horizontal page scrolling at mobile widths


---

## APEX-04: Remove public Admin Console link and audit footer

- **Priority:** P0
- **Type:** Security hygiene / trust
- **Labels:** `security`, `footer`
- **Effort:** S

**Problem**
An "Admin Console" link sits in the public footer, signalling an unfinished product and advertising an admin surface.

**Task**
Remove the link from all public pages. Confirm the admin route itself requires authentication and is not indexable.

**Acceptance criteria**
- [ ] No admin link anywhere in public navigation or footer
- [ ] Admin route redirects unauthenticated visitors to login
- [ ] Admin route is excluded from search indexing (robots/meta) as appropriate

---


---

## APEX-09: Make course cards clickable everywhere

- **Priority:** P1
- **Type:** Bug / UX
- **Labels:** `bug`, `ux`, `catalogue`, `homepage`
- **Effort:** S

**Problem**
Clicking/tapping a course card in the homepage carousel does not navigate to the course.

**Task**
Make the whole card (or at minimum image + title) a link to the course page, with a visible hover/focus state.

**Acceptance criteria**
- [ ] Tapping anywhere on a course card opens that course
- [ ] Cards are keyboard-focusable and Enter opens the course
- [ ] Carousel swipe/drag still works without accidental navigation

---


---

## APEX-01: Remove or substantiate review and outcome claims

- **Priority:** P0
- **Type:** Content / trust
- **Labels:** `trust`, `content`, `homepage`
- **Effort:** S

**Problem**
The homepage claims 4.9 from 17,300+ reviews and shows graduate testimonials and hiring outcomes, while the public verification registry states "No Capstone Certificates Issued Yet". Review counts repeat exactly across courses (e.g. 4,890 twice, 5,340 twice, 5,180 twice), the hero review counter changed between views (17,286+ then 17,300+), and one testimonial shows a rubric score of 78/100 although graduation requires ≥80/100.

**Task**
Audit every number and testimonial on the site. Remove anything that cannot be evidenced, or replace it with honest early-stage positioning (e.g. founding cohort, sample capstone, build-in-public updates).

**Acceptance criteria**
- [ ] No review count, rating or outcome claim appears without a real source behind it
- [ ] No duplicated review counts across courses
- [ ] No animated/fake counters
- [ ] Every testimonial is from a real, named person who agreed to be quoted, or it is removed
- [ ] No testimonial shows a score below the stated pass mark
- [ ] Homepage claims and the certificate registry no longer contradict each other

---


---

## APEX-02: Label sample certificate and fix registry empty state

- **Priority:** P0
- **Type:** UX / trust
- **Labels:** `trust`, `certificates`, `registry`
- **Effort:** S

**Problem**
The sample certificate looks like a real issued credential, and the registry shows a logged-out visitor personal progress ("0/5 Courses Certified"), which reads like unfinished app state.

**Task**
Mark all sample credentials as "Sample" wherever they appear. Give the registry a proper public empty state, and only show personal progress to logged-in users.

**Acceptance criteria**
- [ ] Sample certificate carries a visible "Sample credential" label on homepage and certificate pages
- [ ] Registry explains what verification will look like once certificates are issued, or shows a clearly marked demo credential
- [ ] Logged-out visitors never see personal progress UI
- [ ] Verifying a sample/demo ID returns a result that clearly says it is a demo

---


---

## APEX-03: Source or soften salary claims

- **Priority:** P0
- **Type:** Content / trust
- **Labels:** `trust`, `content`, `careers`
- **Effort:** S

**Problem**
Career pathways show salary bands (e.g. "$96K–$148K", "$105K–$182K") described as "real salary bands" with no source, geography or date.

**Task**
Either cite a reputable source with geography and date for each band, or reframe pathways around target roles and skills without exact pay claims.

**Acceptance criteria**
- [ ] Every salary figure has a named source, geography and date, linked or footnoted
- [ ] Or: salary bands are removed and replaced with target-role descriptions
- [ ] No page implies a job or salary outcome is guaranteed

---


---

# Sprint 2 — Real People, Real Company, Clear Offer

**Goal:** Put a real instructor and a real business behind the site, and make the course/pathway structure and numbers consistent.

**Tickets in order:** APEX-05, APEX-24, APEX-13, APEX-14, APEX-15

**Before you start, you must provide/decide:** You must supply: your name as you want it shown, a photo, a short bio/background, links to real work, support email, and business details for Privacy/Terms/Refund pages. The AI must not invent any of these — if something is missing, it should stop and ask you.

**Sprint done when:** About/Contact/Privacy/Terms/Refund pages live and footer-linked, instructor visible on homepage and About, one course/pathway taxonomy used everywhere, durations add up, and no templated ratings without real reviews.

---

## Step 1 — Plan mode prompt (send this first)

```text
You are working on Apex Academy (https://apexacademy-app.vercel.app). This is Sprint 2: Real People, Real Company, Clear Offer.
Goal: Put a real instructor and a real business behind the site, and make the course/pathway structure and numbers consistent.
Tickets, in order: APEX-05, APEX-24, APEX-13, APEX-14, APEX-15. The full ticket text is included below this prompt.

PLAN MODE — do not write or change any code yet.
1. Read the codebase and find the files each ticket touches.
2. Give me the implementation order and explain any dependencies or conflicts between these tickets.
3. Flag anything unclear, risky, or that needs a decision or content from me. Do not invent prices, testimonials, reviews, credentials, legal details or outcomes.
4. Tell me how you will verify each ticket's acceptance criteria, including mobile widths 320px, 375px, 393px and 430px where relevant.
Wait for my approval before building.
```

## Step 2 — Build mode prompt (send after approving the plan)

```text
Approved. Now BUILD Sprint 2 — Real People, Real Company, Clear Offer — implementing these tickets in this exact order: APEX-05, APEX-24, APEX-13, APEX-14, APEX-15.

Rules:
- Implement ONE ticket at a time. Finish it, verify it against its acceptance criteria, and checkpoint/commit before starting the next ticket.
- Stay inside each ticket's scope. Do not refactor unrelated code, do not start tickets from later sprints, and do not change prices, claims or copy beyond what the ticket says.
- Never invent testimonials, review counts, ratings, salary figures, credentials, legal details or outcomes. If content or a decision is missing, stop and ask me.
- Do not mention Jordan Belfort, 'Three Tens', millionaires or income guarantees anywhere in public copy.
- Custom domain work is out of scope.
- Verify on mobile widths 320px, 375px, 393px and 430px, plus desktop, where the ticket affects layout.
- After each ticket, report: ticket ID, what changed, files changed, and how each acceptance criterion was verified. If a criterion cannot be met, say so plainly instead of marking it done.
- At the end, check the whole sprint against this definition of done: About/Contact/Privacy/Terms/Refund pages live and footer-linked, instructor visible on homepage and About, one course/pathway taxonomy used everywhere, durations add up, and no templated ratings without real reviews.
```

---

## Tickets

## APEX-05: Add About, Contact, Privacy, Terms and Refund pages

- **Priority:** P0
- **Type:** Content / legal / trust
- **Labels:** `trust`, `legal`, `footer`
- **Effort:** M

**Problem**
There are no About, Contact, Privacy or Terms links, no company details and no named people; instructors are generic ("Apex Mentor").

**Task**
Add the missing pages and link them in the footer. Name the founder/instructors with photos and short bios. Include a working contact method.

**Acceptance criteria**
- [ ] About page names who runs Apex Academy, with photo(s) and a short story
- [ ] Contact page/form works and messages reach a monitored inbox
- [ ] Privacy Policy covers account, payment and analytics data
- [ ] Terms of Service covers subscriptions, certificates and acceptable use
- [ ] Refund/guarantee policy matches the guarantee wording used on pricing pages
- [ ] All five pages are linked from the footer on every page


---

## APEX-24: Seller certainty — put a real instructor on the site

- **Priority:** P0
- **Type:** Content / trust
- **Labels:** `trust`, `content`, `homepage`, `about`
- **Effort:** M
- **Depends on:** APEX-05

**Problem**
There is no visible person behind Apex Academy. Instructors are generic ("Apex Mentor"), so visitors cannot judge whether the teacher knows the subject. Estimated seller certainty: ~2/10 — the weakest of the three.

**Task**
Add a "Meet your instructor" section to the homepage and a fuller profile on the About page: real name, photo, relevant background, links to real work/portfolio, and why Apex Academy was built. Add a short video (60–120 seconds) of the instructor teaching or walking through a capstone. State how students get help and typical response times.

**Acceptance criteria**
- [ ] Homepage shows the instructor's real name and photo above the pricing section
- [ ] About page includes background, credentials/work links and the founding story
- [ ] A teaching/capstone walkthrough video is embedded and plays on mobile
- [ ] Support route and expected response time are stated where students will look for them
- [ ] No generic "Apex Mentor" attribution remains where a real person should be named

---


---

## APEX-13: Define course vs pathway vs track — once

- **Priority:** P1
- **Type:** Content / IA
- **Labels:** `content`, `clarity`, `navigation`
- **Effort:** S–M

**Problem**
The site variously claims 14 tracks, 14 courses, 5 career pathways and 3 diploma tracks. A visitor cannot tell what a "track" is.

**Task**
Adopt one taxonomy everywhere, e.g. **14 courses** grouped into **5 career pathways**, each pathway ending in a diploma. Update title tags, hero, catalogue, registry and pricing to match.

**Acceptance criteria**
- [ ] One written definition of course/pathway/diploma, used consistently site-wide
- [ ] Page title and meta description match the taxonomy
- [ ] No page uses "track" to mean two different things
- [ ] Counts (courses, pathways, diplomas) agree on every page

---


---

## APEX-14: Fix course duration and catalogue maths

- **Priority:** P1
- **Type:** Content / data quality
- **Labels:** `content`, `data`, `catalogue`
- **Effort:** S

**Problem**
The SQL course claims "22 hours" while its 12 listed lesson durations total roughly 6.75 hours. Similar inconsistencies affect total catalogue hours ("298h").

**Task**
Compute course duration from lesson durations (plus stated capstone time) from a single data source, and render that everywhere.

**Acceptance criteria**
- [ ] Every course's headline duration equals the sum of its parts, within rounding
- [ ] Catalogue total hours equals the sum of course durations
- [ ] Durations are generated from data, not hard-coded per page

---


---

## APEX-15: De-template course metadata

- **Priority:** P1
- **Type:** Content / trust
- **Labels:** `content`, `trust`, `catalogue`
- **Effort:** M

**Problem**
Every one of the 14 courses is exactly 12 lessons rated 4.8–4.9, which reads as generated placeholder data.

**Task**
Either explain the 12-lesson format as a deliberate design choice ("every course is a 12-milestone build"), or vary lesson counts. Show ratings only when real reviews exist (see APEX-01); otherwise show level, duration and capstone instead.

**Acceptance criteria**
- [ ] No course shows a rating without real reviews behind it
- [ ] The 12-lesson structure is explained as a feature, or lesson counts vary naturally
- [ ] Course cards differentiate courses by level, duration, skills and capstone


---

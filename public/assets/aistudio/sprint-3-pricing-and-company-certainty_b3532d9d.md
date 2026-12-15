# Sprint 3 — Pricing & Company Certainty

**Goal:** Simplify pricing to 2–3 plans with one primary CTA, remove sales-funnel jargon, fix currency conversion, and complete the company-trust surface before payment.

**Tickets in order:** APEX-11, APEX-16, APEX-17, APEX-18, APEX-25

**Before you start, you must provide/decide:** You must decide the final plans and prices before this sprint starts (e.g. Monthly / Annual / Lifetime, exact amounts, trial terms, guarantee terms). The AI must not invent prices or guarantee terms.

**Sprint done when:** Free Lesson 1 is the primary CTA, no page shows more than 3 individual plans, every price converts with the currency toggle, no value-stack/Grand Slam/scarcity jargon, and guarantee/trial/cancellation terms sit next to pricing and match the refund policy.

---

## Step 1 — Plan mode prompt (send this first)

```text
You are working on Apex Academy (https://apexacademy-app.vercel.app). This is Sprint 3: Pricing & Company Certainty.
Goal: Simplify pricing to 2–3 plans with one primary CTA, remove sales-funnel jargon, fix currency conversion, and complete the company-trust surface before payment.
Tickets, in order: APEX-11, APEX-16, APEX-17, APEX-18, APEX-25. The full ticket text is included below this prompt.

PLAN MODE — do not write or change any code yet.
1. Read the codebase and find the files each ticket touches.
2. Give me the implementation order and explain any dependencies or conflicts between these tickets.
3. Flag anything unclear, risky, or that needs a decision or content from me. Do not invent prices, testimonials, reviews, credentials, legal details or outcomes.
4. Tell me how you will verify each ticket's acceptance criteria, including mobile widths 320px, 375px, 393px and 430px where relevant.
Wait for my approval before building.
```

## Step 2 — Build mode prompt (send after approving the plan)

```text
Approved. Now BUILD Sprint 3 — Pricing & Company Certainty — implementing these tickets in this exact order: APEX-11, APEX-16, APEX-17, APEX-18, APEX-25.

Rules:
- Implement ONE ticket at a time. Finish it, verify it against its acceptance criteria, and checkpoint/commit before starting the next ticket.
- Stay inside each ticket's scope. Do not refactor unrelated code, do not start tickets from later sprints, and do not change prices, claims or copy beyond what the ticket says.
- Never invent testimonials, review counts, ratings, salary figures, credentials, legal details or outcomes. If content or a decision is missing, stop and ask me.
- Do not mention Jordan Belfort, 'Three Tens', millionaires or income guarantees anywhere in public copy.
- Custom domain work is out of scope.
- Verify on mobile widths 320px, 375px, 393px and 430px, plus desktop, where the ticket affects layout.
- After each ticket, report: ticket ID, what changed, files changed, and how each acceptance criterion was verified. If a criterion cannot be met, say so plainly instead of marking it done.
- At the end, check the whole sprint against this definition of done: Free Lesson 1 is the primary CTA, no page shows more than 3 individual plans, every price converts with the currency toggle, no value-stack/Grand Slam/scarcity jargon, and guarantee/trial/cancellation terms sit next to pricing and match the refund policy.
```

---

## Tickets

## APEX-11: Make the free lesson the primary CTA

- **Priority:** P1
- **Type:** Conversion / UX
- **Labels:** `conversion`, `homepage`, `onboarding`
- **Effort:** S

**Problem**
The working no-signup Lesson 1 sandbox is the strongest proof of quality, but the homepage leads with subscription/trial CTAs.

**Task**
Make "Try Lesson 1 free — no signup" the primary hero CTA. Keep trial/subscribe as secondary. Consider embedding a mini interactive demo or screenshot of the sandbox in the hero.

**Acceptance criteria**
- [ ] Hero primary CTA goes straight into a free lesson without an account wall
- [ ] Secondary CTA is visually subordinate
- [ ] Clicking the primary CTA from homepage, course page and pricing all reach a working lesson

---


---

## APEX-16: Simplify pricing to 2–3 plans with one primary CTA

- **Priority:** P1
- **Type:** Conversion / pricing
- **Labels:** `pricing`, `conversion`
- **Effort:** M

**Problem**
Pricing shows many overlapping plans ($19/mo billed annually at $229, $299 lifetime, $29/mo, $99/yr, $39/mo cohort, $499/team seat, $49/mo or $299/yr Apex Plus) and two competing primary CTAs ("Start Free 7-Day Trial" vs "Subscribe via Ziina — $299").

**Task**
Reduce to 2–3 clear plans (e.g. Monthly, Annual, Lifetime) with one recommended plan and one primary CTA per page. Move team/cohort pricing to its own page.

**Acceptance criteria**
- [ ] No page shows more than 3 individual plans
- [ ] One primary CTA style/action per pricing section
- [ ] Every plan states billing period, renewal price and cancellation terms
- [ ] The same plan has the same price on homepage, course pages and pricing page
- [ ] Trial terms ("7 days free, card required, cancel before day 7") sit next to the CTA

---


---

## APEX-17: Remove marketing-framework jargon and fake scarcity

- **Priority:** P1
- **Type:** Content / trust
- **Labels:** `content`, `trust`, `pricing`, `homepage`
- **Effort:** S

**Problem**
Visible copy includes "$100M Offers Value Stack", "Grand Slam system", "Dream Outcome", a "$1,253 value stack", bonus values ($147/$97/$197/$79) with no basis, and "Only 10 seats" scarcity.

**Task**
Rewrite these sections in plain learner language: what you build, what you get, what it costs, what happens if it doesn't work for you. Keep scarcity only if it is real and enforced.

**Acceptance criteria**
- [ ] No internal marketing-framework terms remain in public copy
- [ ] Every "value" figure is either removed or justified by a real standalone price
- [ ] Scarcity claims are removed or backed by an enforced limit
- [ ] Guarantee wording is identical on homepage, pricing and refund policy

---


---

## APEX-18: Fix currency toggle consistency

- **Priority:** P1
- **Type:** Bug / pricing
- **Labels:** `bug`, `pricing`, `i18n`
- **Effort:** S

**Problem**
Toggling USD→AED converts headline prices but leaves figures such as $289, $24.92/mo and the $1,253 stack in USD on the same page.

**Task**
Route every price through one currency formatter/conversion, including savings, per-month equivalents and value-stack figures (or remove those figures per APEX-17).

**Acceptance criteria**
- [ ] Selecting AED converts every monetary figure on the page
- [ ] Selecting USD converts everything back
- [ ] Converted figures are arithmetically consistent (e.g. annual ÷ 12 = monthly equivalent shown)
- [ ] Checkout charges in the currency the user selected, or clearly states otherwise before payment


---

## APEX-25: Company certainty — make the business look real and safe to pay

- **Priority:** P0
- **Type:** Content / trust / legal
- **Labels:** `trust`, `legal`, `pricing`, `footer`
- **Effort:** M
- **Depends on:** APEX-01, APEX-02, APEX-04, APEX-05, APEX-16, APEX-17

**Problem**
Company certainty is undermined by missing legal/contact pages, an empty certificate registry contradicting testimonials, inflated-looking review numbers, a public Admin Console link and unclear pricing/guarantee terms. Estimated company certainty: ~3.5/10.

**Task**
Complete the trust surface a cautious buyer checks before paying: legal and contact pages, honest founding-cohort positioning, plain guarantee and cancellation terms next to pricing, consistent prices/currency, and testimonials that describe the experience of buying and learning (support, clarity, feedback), not only outcomes. Only use real testimonials with permission.

**Acceptance criteria**
- [ ] About, Contact, Privacy, Terms and Refund pages are live and footer-linked (APEX-05)
- [ ] No unverifiable review, rating or outcome claim remains (APEX-01)
- [ ] Sample credentials are labelled and the registry does not contradict the homepage (APEX-02)
- [ ] Guarantee, trial and cancellation terms are stated next to every pricing CTA and match the refund policy
- [ ] Any testimonial shown is real, named, used with permission, and includes experience detail
- [ ] Early-stage status is framed honestly (e.g. founding cohort) rather than disguised

---


---

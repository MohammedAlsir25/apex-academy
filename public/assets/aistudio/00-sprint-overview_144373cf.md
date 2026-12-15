# Apex Academy — Sprint Plan

Site: https://apexacademy-app.vercel.app  
Tickets: APEX-01 to APEX-29, divided into 6 sprints. Send **one sprint file at a time** to your AI development tool. Do not send the next sprint until the previous one is checked and saved/committed.

Out of scope for now: custom domain.

## How to run each sprint

1. Open the sprint file and copy the **Master prompt** at the top, together with the full ticket text below it (or attach the sprint file if your tool accepts files).

2. Use **plan mode first** with the plan prompt in the sprint file. Approve the plan.

3. Switch to **build mode** and let it implement the tickets **in the order listed, one at a time**, checkpointing after each ticket.

4. Check the sprint's "Sprint done when" list yourself on your phone.

5. Only then send the next sprint.

## Sprints

### Sprint 1 — Mobile & Trust Cleanup

Fix the broken first impression on mobile and remove the claims that contradict each other. After this sprint the site should look finished and honest, even before new pages are added.

- APEX-06: Fix mobile hero
- APEX-07: Fix course card images and catalogue filter bar
- APEX-08: Fix sticky header, sticky CTA and truncated labels
- APEX-04: Remove public Admin Console link and audit footer
- APEX-09: Make course cards clickable everywhere
- APEX-01: Remove or substantiate review and outcome claims
- APEX-02: Label sample certificate and fix registry empty state
- APEX-03: Source or soften salary claims

**You need to provide/decide:** Decide: remove the review/testimonial/salary claims, or provide real evidence for any you want to keep. Default if unsure: remove them.

**Sprint done when:** Homepage hero readable on mobile, no placeholder images or black filter bar, no Admin Console link, course cards clickable, and no review/outcome/salary claim that contradicts the empty certificate registry.

### Sprint 2 — Real People, Real Company, Clear Offer

Put a real instructor and a real business behind the site, and make the course/pathway structure and numbers consistent.

- APEX-05: Add About, Contact, Privacy, Terms and Refund pages
- APEX-24: Seller certainty — put a real instructor on the site
- APEX-13: Define course vs pathway vs track — once
- APEX-14: Fix course duration and catalogue maths
- APEX-15: De-template course metadata

**You need to provide/decide:** You must supply: your name as you want it shown, a photo, a short bio/background, links to real work, support email, and business details for Privacy/Terms/Refund pages. The AI must not invent any of these — if something is missing, it should stop and ask you.

**Sprint done when:** About/Contact/Privacy/Terms/Refund pages live and footer-linked, instructor visible on homepage and About, one course/pathway taxonomy used everywhere, durations add up, and no templated ratings without real reviews.

### Sprint 3 — Pricing & Company Certainty

Simplify pricing to 2–3 plans with one primary CTA, remove sales-funnel jargon, fix currency conversion, and complete the company-trust surface before payment.

- APEX-11: Make the free lesson the primary CTA
- APEX-16: Simplify pricing to 2–3 plans with one primary CTA
- APEX-17: Remove marketing-framework jargon and fake scarcity
- APEX-18: Fix currency toggle consistency
- APEX-25: Company certainty — make the business look real and safe to pay

**You need to provide/decide:** You must decide the final plans and prices before this sprint starts (e.g. Monthly / Annual / Lifetime, exact amounts, trial terms, guarantee terms). The AI must not invent prices or guarantee terms.

**Sprint done when:** Free Lesson 1 is the primary CTA, no page shows more than 3 individual plans, every price converts with the currency toggle, no value-stack/Grand Slam/scarcity jargon, and guarantee/trial/cancellation terms sit next to pricing and match the refund policy.

### Sprint 4 — Product Proof & Homepage Flow

Prove the product outcome before the paywall, fix catalogue search, add the save-progress moment, and reorder the homepage so product, seller and company proof all appear before pricing.

- APEX-19: Show a real sample capstone and rubric
- APEX-23: Product certainty — prove the outcome before the paywall
- APEX-10: Fix catalogue search and result counts
- APEX-12: Save-progress prompt after Lesson 1
- APEX-26: Homepage order and FAQ audit against the three certainties

**You need to provide/decide:** Provide or approve one real sample capstone (brief, code/repo, case study, rubric scoresheet), clearly labelled as a sample. Decide where saved-progress accounts are stored if auth does not exist yet.

**Sprint done when:** Sample capstone and rubric reachable within two clicks of the homepage, catalogue search returns relevant results with matching counts, Lesson 1 completion prompts save-progress without losing work, and homepage order is hero → how it works → sample capstone → instructor → trust/guarantee → pricing → FAQ.

### Sprint 5 — 20 Answers Goal-Setting Exercise

Add the 20 Answers exercise as a lead magnet: one specific career question, 20 written answers, choose the strongest, get a course recommendation and a saved plan.

- APEX-27: Build the "20 Answers" interactive exercise (MVP)
- APEX-28: Turn the chosen answer into a course recommendation and saved plan
- APEX-29: Placement, copy and measurement for the exercise

**You need to provide/decide:** Approve the target roles/pathways list used in the exercise and where saved plans/emails go. No income or millionaire framing anywhere.

**Sprint done when:** Exercise completable on mobile with autosave and progress, results screen recommends a course and starts free Lesson 1, plan can be exported or saved, entry points are secondary to the free-lesson CTA, and funnel analytics events fire.

### Sprint 6 — Polish, Accessibility, SEO & Final QA

Final quality pass: accessibility, search/social metadata, and a full end-to-end journey test on a real phone.

- APEX-20: Accessibility pass
- APEX-21: SEO and social-share metadata per page
- APEX-22: End-to-end journey QA on a real phone

**You need to provide/decide:** A real phone for the final journey test, and approval of page titles/descriptions and share images.

**Sprint done when:** WCAG AA contrast and focus states, unique metadata and working share previews, sitemap present, and the full journey homepage → catalogue → course → free lesson → save progress → pricing → checkout → registry completes on a real phone with screenshots.

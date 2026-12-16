# ui-ux-product-designer — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

Checkout prototype/spec: tokens, worked WCAG contrast, heuristic audit, usability script

## Submission checklist

1. Checkout prototype/spec (the artefact), containing:
2. Case-study brief (300–500 words): the user problem, what friction was removed and why, how accessibility was verified quantitatively, and what the spec does not yet prove (e.g. no screen-reader or real-user testing yet).
3. Reconciliation check: the numbers tie out — every screen in the flow has a spec, every token pair used on those screens appears in the contrast table, spacing values are 8pt multiples or exceptions are named, and every touch target in the mobile spec meets 44px. Any mismatch is named and explained.

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** Use them exactly; do not invent replacements, customers, results or outcomes. Show the inputs you use in your artefact so a marker can re-derive every number. If you change or exclude any input, name it and explain why in your reconciliation/self-check.

### Scenario: fictional checkout redesign brief (“Ledgerly” subscription checkout)

User job: a freelance designer subscribing to Ledgerly Pro wants to know the full price and finish paying without surprises. Current-flow facts to fix: tax is revealed only on the final step (the “hidden tax” pain); a mandatory survey blocks payment; account creation is forced before payment; a double-click can double-submit; a card error wipes the whole form; the confirmation step exists in the flow. Supplied pricing: Pro plan **$15/month before tax**; tax rate **5%** — show tax-inclusive pricing from plan selection. Defer the survey to post-purchase. Flow steps to specify (every step needs a screen spec): plan selection → details/payment → review → confirmation/success, plus loading, error-recovery and empty states. One primary CTA per group; errors dual-coded (icon + text) with recovery copy; focus ring, submit lock and input preservation specified.

### Colour tokens to test (luminance supplied — hex→luminance conversion is not taught, so use these)

| Token | Hex | Relative luminance |
|---|---|---:|
| --surface-canvas | #FFFFFF | 1.0000 |
| --surface-frame | #00205B | 0.0179 |
| --surface-accent | #003087 | 0.0386 |
| --cta-primary | #F2A900 | 0.4725 |
| --text-error | #B3261E | 0.1106 |
| --text-muted | #64748B | 0.1706 |
| --text-on-dark | #FFFFFF | 1.0000 |

Contrast = (L1 + 0.05) / (L2 + 0.05), lighter over darker, ratios to 2 decimals with AA/AAA verdicts. **Every** text/background pair used on your screens must appear in the contrast table — including the mobile sticky checkout bar. If a pair fails, change the pairing, not the maths. Semantic 60-30-10 roles required.

### Geometry, type and usability inputs

8pt spacing grid (exceptions named); card outer radius 24px with 16px padding (work the concentric inner radius); body type ≥ 16px, line height 1.5–1.65, measure 55–75ch; every touch target ≥ 44×44px, primary buttons 48px tall; mobile viewport 390px wide, desktop 1280px. Usability script: five neutral, goal-framed scenario tasks for freelance designers (recruiting criteria stated), no location/colour clues (never “tap the yellow button”), moderation discipline and an observation sheet included, and **no fabricated results** — the brief must state what the spec does not yet prove (e.g. no screen-reader or real-user testing yet).

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: Problem frame, flow & heuristic fixes, Screen spec, hierarchy & states, Semantic tokens & WCAG contrast maths, Typography, 8pt geometry & touch targets, Usability test script.

## Rubric (published before you start)

### Problem frame, flow & heuristic fixes — 20 points (core)

Full marks: Problem statement centred on the user's job and the hidden-tax pain; flow removes/defers low-value steps, price incl. tax upfront; heuristic table maps violation → fix (status visibility, error prevention, recovery)

Common deductions: Redesign justified by "looks dated"; survey still mandatory pre-payment; heuristics named with no mapped fix

### Screen spec, hierarchy & states — 20 points (core)

Full marks: Every flow step specified; one primary CTA per group; dual-coded errors with recovery copy; focus ring, loading lock and input preservation specified; success/empty state present

Common deductions: Happy-path-only screens; colour-only errors; submit button live during processing; form wiped on one field error

### Semantic tokens & WCAG contrast maths — 20 points (core)

Full marks: 60-30-10 roles with semantic names; every used text/background pair calculated from luminance with AA/AAA verdicts; failing pairs changed; ratios correct to 2 decimals

Common deductions: Hardcoded colour names as tokens; "meets AA" asserted with no calculation; white text on a light action colour left failing

### Typography, 8pt geometry & touch targets — 10 points (core)

Full marks: Body ≥ 16px, 1.5–1.65 line height, 55–75ch measure; spacing on the 8pt grid; inner = outer − padding worked; all targets ≥ 44×44px, no overflow

Common deductions: 12px helper text carrying essential instructions; off-grid spacing unexplained; 40px icon buttons

### Usability test script — 10 points (core)

Full marks: Five neutral scenario tasks, no location/colour clues, goal-framed; moderation discipline and observation sheet included; no fabricated results

Common deductions: "Click the yellow button top-right" coaching; opinion questions instead of tasks; invented participant findings

### Reconciliation & internal consistency — 10 points

Full marks: Flow steps = specified screens; contrast table covers every pair used; spacing/target audits complete; mismatches named

Common deductions: Confirmation in the flow but never specified; a token pair used on mobile missing from the contrast table

### Brief communication — 10 points

Full marks: 300–500 words, plain language, verification described quantitatively, limits stated honestly, no invented outcomes

Common deductions: "Fully accessible / AAA compliant" overclaim; aesthetic adjectives instead of evidence; conversion-uplift claims with no test behind them

## Graded sample (SAMPLE)

Sample total: **86/100 — Pass (SAMPLE, not a real student)**

The sample spec frames the hidden-tax problem correctly, defers the survey post-purchase, shows tax-inclusive pricing from plan selection, and audits the double-billing and form-wiping violations against Nielsen's status-visibility, error-prevention and recovery heuristics with mapped fixes. Tokens follow Lesson 8's palette semantically (--surface-canvas #FFFFFF, luminance 1.0000; --surface-frame #00205B, 0.0179; --surface-accent #003087, 0.0386; --cta-primary #F2A900, 0.4725) and the contrast table is worked properly: frame-on-canvas (1.05 / 0.0679) = 15.47:1 AAA, white-on-accent = 11.85:1 AAA, frame-on-CTA = 7.70:1 AAA, error #B3261E (0.1106) on canvas = 6.54:1 AA, muted #64748B (0.1706) on canvas = 4.76:1 AA. Geometry is clean — card outer radius 24, padding 16, inner radius 8 — and primary buttons are 48px tall. Weaknesses: the mobile sticky checkout bar specifies a white label on --cta-primary, which calculates to 2.01:1 and fails AA outright, contradicting the spec's own frame-on-CTA pairing; muted text at 4.76:1 is used for 12px helper copy carrying essential instructions; one icon button is 40×40px; the confirmation step appears in the flow but has no screen spec; usability Task 3 tells participants to use "the yellow button", coaching the discoverability it claims to test; and the brief calls the result "fully AAA accessible".

- Problem frame, flow & heuristics: 18/20 — Empathy frame, tax transparency and violation→fix mapping are exactly right. −2: account-creation step retained pre-payment with no justification against Lesson 2's friction logic.
- Screen spec, hierarchy & states: 17/20 — One primary CTA per group; dual-coded errors, focus ring, submit lock and input preservation all specified. −3: confirmation/success screen missing from the spec, and the empty state is named but not designed.
- Tokens & WCAG contrast maths: 18/20 — Semantic 60-30-10 tokens; five pairs calculated correctly with honest AA/AAA verdicts. −2: the mobile sticky bar's white-on-gold label (2.01:1) is a used pair that never reaches the contrast table — and fails.
- Typography, geometry & touch: 8/10 — 16px/1.6 body, 65ch measure, concentric radius worked, 48px primary targets. −2: essential helper copy at 12px in barely-AA muted, and a 40×40px icon button below the 44px floor.
- Usability test script: 8/10 — Four neutral goal-based tasks with a proper observation sheet; no fabricated results. −2: Task 3's "yellow button" clue coaches participants, so it cannot measure discoverability.
- Reconciliation: 9/10 — Spacing audit complete (one 12px exception named and justified); token table matches desktop screens. −1: self-check misses both the unspecified confirmation step and the uncalculated mobile pair.
- Brief communication: 8/10 — Quantitative, specific, limits mostly stated. −2: "fully AAA accessible" overclaims — two pairs are AA-only and no keyboard/screen-reader testing is evidenced.

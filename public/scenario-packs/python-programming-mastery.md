# python-programming-mastery — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

main.py module + demo run + edge-case table

## Submission checklist

1. Code module (main.py, pure Python, no imports beyond the standard library basics taught) assembling the course functions into one expense & operations assistant:
2. Demo run output — the module executed once on a sample batch the learner defines in the code (expenses, log lines, a cache lookup, a duplicated event batch), printing the banner, category totals, log summary, and deduplicated total so a marker can see the pieces working together, not just defined.
3. Architecture brief (300–500 words): how sanitization, guards, TTL boundaries, and deduplication each protect data accuracy, and the weakest point of the learner's own module. (This keeps the current brief prompt as the cover note, not the whole submission.)
4. Reconciliation / self-check: an edge-case table of at least 8 checks actually run (input → expected → actual), which must include: empty expense list, negative amount excluded, " Cloud "/"cloud" merged, analyze_logs([]), cache lookup at exactly now_ts == expires_at, duplicate event IDs with different seq, and retry delay at the max_ms cap. One number must reconcile (e.g. category totals sum to the valid-expenses total; deduplicated sum matches the kept events).

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** Use them exactly; do not invent replacements, customers, results or outcomes. Show the inputs you use in your artefact so a marker can re-derive every number. If you change or exclude any input, name it and explain why in your reconciliation/self-check.

### Scenario: fictional “Alex Wallet” expense & operations assistant

Profile inputs for the banner: name `Alex`, wallet `Alex Wallet`, currency `USD`. Validation contract: amount ≤ 0 → `INVALID`; amount > 200 → `APPROVAL_NEEDED`; otherwise `APPROVED` (boundaries at exactly 0 and exactly 200 must be tested and must agree across every helper). Categories are normalised with `.strip().lower()` before grouping; non-positive amounts are excluded from totals; totals rounded to 2 decimals once at the end; empty expense list returns `{}`.

### Demo batch (use exactly this for the demo run)

Expenses: `(" Cloud ", 42.50)`, `("cloud", 17.50)`, `("Food", 23.25)`, `("food", -10.00)` (refund entry), `("Transport", 0.00)`. Category totals must reconcile to the valid-expenses total; state how the 0.00 entry is treated and keep it consistent with the validator.

Log lines (20; parse status as integer; ≥ 500 counts as server error, 200/404 ignored; error_rate rounded to 1 decimal):

```text
GET /home 200
GET /login 200
POST /pay 502
GET /missing 404
GET /dashboard 200
POST /pay 500
GET /reports 200
GET /missing-page 404
POST /upload 200
GET /home 200
GET /settings 200
POST /pay 502
GET /profile 200
GET /old-link 404
POST /login 200
GET /dashboard 200
GET /export 200
POST /pay 200
GET /help 200
GET /home 200
```

Cache inputs: entry `fx_rate` stored with `expires_at = 1000`; lookups at `now_ts = 999` (hit), `now_ts = 1000` (exactly at expiry — must miss), `now_ts = 1001` (miss), and unknown key `nope` (returns `{"hit": False, "value": None}`).

Event batch for deduplication (keep highest `seq` per id; sum kept amounts, rounded):

```csv
id,seq,amount
evt-1,1,10.00
evt-2,1,25.50
evt-1,3,12.00
evt-3,1,7.25
evt-2,2,25.50
```

Retry inputs: base delay 100 ms, doubling each attempt, `max_ms = 1000`, `max_attempts = 5` — demonstrate the cap and the `attempt >= max_attempts` stop case. Edge-case table (≥ 8 checks actually run) must include: empty expense list, negative amount excluded, `" Cloud "`/`"cloud"` merged, `analyze_logs([])`, cache lookup at exactly `now_ts == expires_at`, duplicate event IDs with different `seq`, retry delay at the `max_ms` cap, and amount exactly 0 / exactly 200 validation boundaries.

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: Input sanitization & dictionary aggregation, Log analysis & zero-division safety, TTL cache & deduplication/retry reliability.

## Rubric (published before you start)

### Input sanitization & dictionary aggregation — 20 points (core)

Full marks: Categories normalised with .strip().lower() before grouping; non-positive amounts excluded; .get() accumulation with no KeyError path; totals rounded to 2 decimals; empty list returns {} cleanly

Common deductions: " Cloud " and "cloud" counted as separate categories; refunds/negatives inflating totals; crash on first sight of a new category

### Validation, rounding & money handling — 15 points

Full marks: INVALID/APPROVAL_NEEDED/APPROVED boundaries exact at 0 and 200; currency totals rounded once at the end, not per-item drift; banner/profile variables formatted cleanly

Common deductions: Boundary off-by-one (amount < 0 lets 0 through); float artefacts like 42.599999 in output

### Log analysis & zero-division safety — 15 points (core)

Full marks: Status parsed as integer from log lines; >= 500 counted, 200/404 ignored; error_rate rounded to 1 decimal; analyze_logs([]) returns zeros instead of crashing

Common deductions: ZeroDivisionError on empty input; 404 counted as a server error; error rate as a raw float

### TTL cache & deduplication/retry reliability — 20 points (core)

Full marks: Cache hit only when now_ts < expires_at, equality treated as miss, unknown key returns {"hit": False, "value": None}; dedupe keeps highest seq per id and sums kept amounts rounded; backoff doubles, caps at max_ms, and stops at max_attempts

Common deductions: <= expiry serving stale data at the boundary; first-seen (not highest-seq) event kept; uncapped retry delays; retries that never stop

### Integration & demo run — 10 points

Full marks: Module runs end-to-end as submitted with no errors; demo output shows banner, totals, log summary, and dedupe result from one coherent sample batch; functions are reused, not copy-pasted variants

Common deductions: Code that only works function-by-function; demo output pasted from separate runs; syntax/runtime error on execution

### Edge-case evidence & reconciliation — 10 points

Full marks: ≥8 run checks including every mandated case in §2.4; reconciled total ties out; any check that initially failed is reported with its fix

Common deductions: Happy-path-only table; expected values copied from output; totals that don't tie

### Architecture brief communication — 10 points

Full marks: 300–500 words, plain language, each safeguard tied to the data error it prevents; weakest point named; no invented capability claims

Common deductions: Function-by-function narration with no "why"; claims (file storage, live API calls) the code doesn't contain; over/under length

## Graded sample (SAMPLE)

Sample total: **88/100 — Pass (SAMPLE, not a real student)**

The sample module prints the Alex Wallet (USD) banner, then processes a sample batch: expenses " Cloud " 42.50, "cloud" 17.50, "Food" 23.25, and a −10.00 refund entry. summarize_expenses correctly merges the cloud entries into {"cloud": 60.00, "food": 23.25} and excludes the negative; category totals reconcile to the valid total of 83.25. analyze_logs over 20 sample lines counts 3 server errors (two 502s, one 500; 404s ignored) → error_rate 15.0, and analyze_logs([]) returns zeros safely. read_cache hits before expiry and correctly misses at exactly now_ts == expires_at. deduplicate_batch keeps the highest-seq version of a duplicated event, and next_retry_delay caps at max_ms. Weaknesses: validation uses amount < 0 in one helper, so a 0.00 expense is APPROVED there even though summarize_expenses excludes it — the two halves of the module disagree; rounding is applied per category but the demo prints one total as 83.2 (one decimal) while the brief quotes 83.25; the retry function returns the capped delay correctly but the demo never shows the attempt >= max_attempts stop case, and the edge-case table (9 checks) omits it too; function names are clear but two helpers have no docstring or comment explaining their guard. The brief (377 words) explains each safeguard's purpose well but describes the module as an "interactive CLI" when the demo batch is hardcoded in the code.

- Input sanitization & dictionary aggregation: 18/20 — Category merging, negative exclusion, and rounding are exactly right and reconcile. −2: the 0.00-amount disagreement between validator and summarizer (see criterion 2) means sanitization rules aren't single-sourced.
- Validation, rounding & money handling: 13/15 — 200-boundary and currency rounding correct. −2: amount < 0 lets 0.00 through as APPROVED; demo prints 83.2 against the brief's 83.25.
- Log analysis & zero-division safety: 14/15 — Counts, rate, and empty-list guard all correct. −1: log lines with extra spaces parse correctly only because of a defensive strip() the brief never mentions — works, but unexplained.
- TTL cache & deduplication/retry reliability: 17/20 — Strict expiry boundary and highest-seq dedupe are test-proven. −3: the max_attempts stop case is implemented but never demonstrated in demo or edge-case table, so half the retry contract is unverified.
- Integration & demo run: 9/10 — Runs end-to-end; one coherent batch through every subsystem. −1: demo data hardcoded with no comment saying where real input would enter.
- Edge-case evidence & reconciliation: 8/10 — 9 checks, totals tie to 83.25. −2: mandated retry-stop check missing; table stops at the checklist elsewhere.
- Architecture brief communication: 9/10 — Each safeguard tied to the error it prevents; weakest point (hardcoded demo) named. −1: "interactive CLI" overclaims a scripted demo.

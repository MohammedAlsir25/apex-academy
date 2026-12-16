# machine-learning-engineering — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

Pure-Python fraud engine + evaluation report vs baseline

## Submission checklist

1. Engine code (fraud_engine.py, pure Python, no libraries beyond math) assembling the course functions:
2. Evaluation report (one page of tables): training MSE before/after, test-set confusion counts, precision/recall/F1, the all-zeros baseline ("predict safe every time") accuracy and recall for comparison, and the top cosine match with its similarity score.
3. Architecture brief (300–500 words): why F1 over accuracy here, what a false positive costs vs a false negative, and the weakest point of the learner's own engine. (This keeps the current brief prompt as the cover note, not the whole submission.)
4. Reconciliation / self-check: confusion counts sum to the test-set size (tp+fp+tn+fn = N); precision/recall/F1 recomputed by hand from the counts and shown to match the code output; any excluded or constant feature named.

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** Use them exactly; do not invent replacements, customers, results or outcomes. Show the inputs you use in your artefact so a marker can re-derive every number. If you change or exclude any input, name it and explain why in your reconciliation/self-check.

### Scenario: synthetic fraud dataset (invented; no real transactions)

Features: `amount_k` (transaction amount in thousands of dollars), `failed_logins` (failed login attempts in the prior hour), `channel_code` (constant `1` for every row — a deliberate constant column your scaler must survive), `label` (1 = fraud, 0 = safe). Training set: 80 rows (8 fraud, 72 safe). Test set: 50 rows (5 fraud, 45 safe) — the all-zeros “predict safe every time” baseline therefore scores 90% accuracy and 0% recall; report it. Fit the scaler on **training data only**, then apply it to test data (fitting on test data is leakage). Suggested training settings to state and justify or vary explicitly: learning rate 0.1, 200 gradient steps, decision threshold 0.5 on the clamped sigmoid (clamp logit to [-20, 20] before `math.exp`). Report training MSE before/after, test confusion counts (tp+fp+tn+fn = 50), precision/recall/F1 recomputed by hand from the counts, and the false-positive vs false-negative cost discussion.

```csv
id,amount_k,failed_logins,channel_code,label
TR-01,0.2,0,1,0
TR-02,3.9,1,1,0
TR-03,3.6,2,1,0
TR-04,3.3,0,1,0
TR-05,3.0,1,1,0
TR-06,2.7,2,1,0
TR-07,2.4,0,1,0
TR-08,2.1,1,1,0
TR-09,1.8,2,1,0
TR-10,1.5,0,1,0
TR-11,1.2,1,1,0
TR-12,0.9,2,1,0
TR-13,0.6,0,1,0
TR-14,0.3,1,1,0
TR-15,4.0,2,1,0
TR-16,3.7,0,1,0
TR-17,3.4,1,1,0
TR-18,3.1,2,1,0
TR-19,2.8,0,1,0
TR-20,2.5,1,1,0
TR-21,2.2,2,1,0
TR-22,1.9,0,1,0
TR-23,1.6,1,1,0
TR-24,1.3,2,1,0
TR-25,1.0,0,1,0
TR-26,0.7,1,1,0
TR-27,0.4,2,1,0
TR-28,4.1,0,1,0
TR-29,3.8,1,1,0
TR-30,3.5,2,1,0
TR-31,3.2,0,1,0
TR-32,2.9,1,1,0
TR-33,2.6,2,1,0
TR-34,2.3,0,1,0
TR-35,2.0,1,1,0
TR-36,1.7,2,1,0
TR-37,1.4,0,1,0
TR-38,1.1,1,1,0
TR-39,0.8,2,1,0
TR-40,0.5,0,1,0
TR-41,0.2,1,1,0
TR-42,3.9,2,1,0
TR-43,3.6,0,1,0
TR-44,3.3,1,1,0
TR-45,3.0,2,1,0
TR-46,2.7,0,1,0
TR-47,2.4,1,1,0
TR-48,2.1,2,1,0
TR-49,1.8,0,1,0
TR-50,1.5,1,1,0
TR-51,1.2,2,1,0
TR-52,0.9,0,1,0
TR-53,0.6,1,1,0
TR-54,0.3,2,1,0
TR-55,4.0,0,1,0
TR-56,3.7,1,1,0
TR-57,3.4,2,1,0
TR-58,3.1,0,1,0
TR-59,2.8,1,1,0
TR-60,2.5,2,1,0
TR-61,2.2,0,1,0
TR-62,1.9,1,1,0
TR-63,1.6,2,1,0
TR-64,1.3,0,1,0
TR-65,1.0,1,1,0
TR-66,0.7,2,1,0
TR-67,0.4,0,1,0
TR-68,4.1,1,1,0
TR-69,3.8,2,1,0
TR-70,3.5,0,1,0
TR-71,3.2,1,1,0
TR-72,2.9,2,1,0
TR-73,6.0,4,1,1
TR-74,8.9,5,1,1
TR-75,6.8,6,1,1
TR-76,9.7,7,1,1
TR-77,7.6,8,1,1
TR-78,10.5,9,1,1
TR-79,8.4,4,1,1
TR-80,6.3,5,1,1
```

Test set (score only after training; do not fit anything on it):

```csv
id,amount_k,failed_logins,channel_code,label
TE-01,0.3,0,1,0
TE-02,4.4,3,1,0
TE-03,4.0,2,1,0
TE-04,3.6,1,1,0
TE-05,3.2,0,1,0
TE-06,2.8,3,1,0
TE-07,2.4,2,1,0
TE-08,2.0,1,1,0
TE-09,1.6,0,1,0
TE-10,1.2,3,1,0
TE-11,0.8,2,1,0
TE-12,0.4,1,1,0
TE-13,4.5,0,1,0
TE-14,4.1,3,1,0
TE-15,3.7,2,1,0
TE-16,3.3,1,1,0
TE-17,2.9,0,1,0
TE-18,2.5,3,1,0
TE-19,2.1,2,1,0
TE-20,1.7,1,1,0
TE-21,1.3,0,1,0
TE-22,0.9,3,1,0
TE-23,0.5,2,1,0
TE-24,4.6,1,1,0
TE-25,4.2,0,1,0
TE-26,3.8,3,1,0
TE-27,3.4,2,1,0
TE-28,3.0,1,1,0
TE-29,2.6,0,1,0
TE-30,2.2,3,1,0
TE-31,1.8,2,1,0
TE-32,1.4,1,1,0
TE-33,1.0,0,1,0
TE-34,0.6,3,1,0
TE-35,4.7,2,1,0
TE-36,4.3,1,1,0
TE-37,3.9,0,1,0
TE-38,3.5,3,1,0
TE-39,3.1,2,1,0
TE-40,2.7,1,1,0
TE-41,2.3,0,1,0
TE-42,1.9,3,1,0
TE-43,1.5,2,1,0
TE-44,1.1,1,1,0
TE-45,0.7,0,1,0
TE-46,5.5,3,1,1
TE-47,8.6,8,1,1
TE-48,6.2,6,1,1
TE-49,9.3,4,1,1
TE-50,6.9,9,1,1
```

Cosine retrieval inputs: known-fraud fingerprint vector `[8.5, 7]` on (`amount_k`, `failed_logins`) — state whether you compare raw or scaled features and why; find the closest test transaction and report its id and similarity. Your code must also handle an empty list and a zero vector (similarity 0.0, not a crash), and name the excluded/constant feature in the report.

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: Feature scaling & safeguards, Gradient-descent training, Imbalanced evaluation: precision/recall/F1.

## Rubric (published before you start)

### Feature scaling & safeguards — 20 points (core)

Full marks: Mean/std/z-score correct on a shown example; empty list and constant column (std == 0) handled without crashing; scaler fitted on training data only, then applied to test data

Common deductions: Division by zero on a constant feature; scaler refitted on the test set (leakage); raw amounts left unscaled so one feature dominates

### Gradient-descent training — 20 points (core)

Full marks: MSE computed correctly; gradient updates move weights downhill (MSE after < MSE before, both reported); learning rate and iteration count stated; empty-input guard present

Common deductions: Weights updated uphill (sign error); one step claimed as "trained" with no MSE comparison; learning rate so large MSE explodes, unnoticed

### Sigmoid probability scoring — 15 points

Full marks: Logit is bias + dot product; clamped to [-20, 20] before math.exp; output in (0, 1), 0.5 at logit 0; decision threshold stated explicitly

Common deductions: No clamp (overflow on extreme input); unbounded line score presented as a probability; threshold unstated or silently 0.5

### Imbalanced evaluation: precision/recall/F1 — 20 points (core)

Full marks: Confusion counts correct and sum to test N; precision/recall/F1 match hand recomputation; zero-division guards; all-zeros baseline reported and beaten on recall/F1, not just accuracy; FP vs FN cost discussed

Common deductions: Accuracy-only claim on imbalanced data; F1 quoted with no counts behind it; metrics computed on training data; baseline omitted

### Cosine anomaly retrieval — 10 points

Full marks: Dot product and norms correct; similarity in [-1, 1]; zero vector returns 0.0, not a crash; top match identified with score and a sanity comment

Common deductions: Zero-norm division crash; similarity > 1 from arithmetic error, unnoticed; match reported with no score

### Reconciliation & self-check — 5 points

Full marks: Counts tie to N; hand-recomputed metrics match code output to rounding; excluded/constant features named

Common deductions: Numbers that don't tie; discrepancies hidden rather than explained

### Architecture brief communication — 10 points

Full marks: 300–500 words, plain language, F1-over-accuracy justified from the learner's own counts; weakest point named; no invented performance or deployment claims

Common deductions: "Production-ready fraud system" claims; metrics in prose that differ from the tables; over/under length

## Graded sample (SAMPLE)

Sample total: **86/100 — Pass (SAMPLE, not a real student)**

The sample engine standardizes amount_k and failed_logins, trains linear weights with 200 gradient steps at learning rate 0.1 (training MSE falls from 0.1840 to 0.0712), and scores the 50-transaction test set (5 fraud, 45 safe) through the clamped sigmoid at threshold 0.5. Result: TP 4, FP 2, TN 43, FN 1 — precision 4/6 = 0.6667, recall 4/5 = 0.8000, F1 = 0.7273, accuracy 47/50 = 94%. The all-zeros baseline scores 90% accuracy with 0% recall, and the sample correctly uses it to justify F1. Cosine retrieval finds test transaction #37 as the closest match to the known-fraud fingerprint at similarity 0.93. Weaknesses: the scaler was fitted on training + test data combined before the learner caught it in the brief — reported honestly but not re-run, so test metrics carry mild leakage; the learning rate is stated but never justified or compared; threshold 0.5 is used by default with no discussion of whether catching the missed fraud (FN) is worth more false alarms; cosine features are compared unscaled, so amount_k dominates the fingerprint. The brief (402 words) names the leakage itself, which earns communication credit, but calls the sigmoid output "calibrated probability" with no calibration check behind it.

- Feature scaling & safeguards: 18/20 — Guards are correct, including the constant-column case. −2: scaler fitted on all 50 rows rather than training-only — leakage, honestly disclosed but not fixed.
- Gradient-descent training: 17/20 — MSE genuinely falls (0.1840 → 0.0712) over 200 stated steps. −3: learning rate 0.1 asserted with no comparison; no MSE-per-iteration evidence that it converged rather than stopped early.
- Sigmoid probability scoring: 13/15 — Clamp present, outputs bounded, threshold stated. −2: 0.5 threshold adopted by default — no reasoning about the FP/FN trade-off it sets.
- Imbalanced evaluation: 17/20 — Counts, precision/recall/F1, and the all-zeros baseline are all correct and mutually consistent. −3: FP cost (blocked honest buyers) mentioned in one clause only; with precision 0.67, one in three alerts is false and the report should say what that means operationally.
- Cosine anomaly retrieval: 8/10 — Correct formula, zero-vector guard, top match #37 at 0.93. −2: fingerprint compared on unscaled features, contradicting the sample's own Lesson 4 reasoning.
- Reconciliation & self-check: 4/5 — Counts sum to 50; hand-recomputed F1 matches code output. −1: the constant feature excluded from scaling is named in code comments but not in the report.
- Architecture brief communication: 9/10 — F1 justification is grounded in the sample's own baseline comparison; leakage self-reported. −1: "calibrated probability" overclaims — no calibration was checked.

// SQL capstone (SQL-01/SQL-02): one canonical schema, an explicit Q1-Q4
// assignment, and execution-based marking. Content: Curriculum SQL fix
// content pack (approved 2026-12-16) — schema, seed data, Q1-Q4 spec and
// marking keys are taken from it exactly. The same evaluator runs in the
// browser (instant feedback) and on the server (certificate route), so a
// certificate can never mint from learner-typed scores: criterion marks are
// derived from running the submitted queries against the seeded tables plus
// structured checks on the brief (length, reconciliation figures, named
// exclusions). All seed data is fictional SAMPLE input invented for
// assessment. Dialect: Postgres-style SQL as taught in the browser engine.

import { runSqlSandbox, type SqlTableRow } from './sandbox-engines';

export const SQL_CAPSTONE_COURSE_ID = 'sql-relational-mastery';

export interface SqlCapstoneQuestion {
  id: 'q1' | 'q2' | 'q3' | 'q4';
  title: string;
  spec: string;
  requiredColumns: string[];
}

export const SQL_CAPSTONE_SCHEMA_SQL = [
  'customers(id, name, plan, region)                    -- region may be NULL',
  "orders(order_id, customer_id, status, amount)        -- status: 'paid' | 'refunded'; customer_id -> customers.id",
  'accounts(id, company, region)',
  'invoices(invoice_id, customer_id, amount, discount, paid)',
  '                                                     -- paid: 1 = paid, 0 = unpaid; customer_id -> accounts.id',
  '-- Net invoice value = amount - discount. Money is whole dollars.',
].join('\n');

/** Canonical seeded tables (content pack §1.2, seeded exactly). Seed facts:
 *  exactly 2 zero-order customers (C3 Cedar Labs, C8 Harbor Bio), exactly 1
 *  NULL region (C7 Grove Works, with a paid order), exactly 1 refunded order
 *  (107, $500), 2 unpaid invoices, NA revenue tie 800/800, APAC tie 580/580,
 *  1 zero-paid-revenue account (A6 Falcon Labs). */
export const SQL_CAPSTONE_TABLES: Record<string, SqlTableRow[]> = {
  customers: [
    { id: 'C1', name: 'Acme Robotics', plan: 'Enterprise', region: 'NA' },
    { id: 'C2', name: 'Beacon Health', plan: 'Pro', region: 'EU' },
    { id: 'C3', name: 'Cedar Labs', plan: 'Starter', region: 'NA' },
    { id: 'C4', name: 'Delta Logistics', plan: 'Enterprise', region: 'APAC' },
    { id: 'C5', name: 'Ember Health', plan: 'Pro', region: 'EU' },
    { id: 'C6', name: 'Falcon Ops', plan: 'Pro', region: 'NA' },
    { id: 'C7', name: 'Grove Works', plan: 'Starter', region: null },
    { id: 'C8', name: 'Harbor Bio', plan: 'Starter', region: 'APAC' },
  ],
  orders: [
    { order_id: 101, customer_id: 'C1', status: 'paid', amount: 600 },
    { order_id: 102, customer_id: 'C1', status: 'paid', amount: 400 },
    { order_id: 103, customer_id: 'C2', status: 'paid', amount: 320 },
    { order_id: 104, customer_id: 'C4', status: 'paid', amount: 450 },
    { order_id: 105, customer_id: 'C5', status: 'paid', amount: 240 },
    { order_id: 106, customer_id: 'C6', status: 'paid', amount: 500 },
    { order_id: 107, customer_id: 'C6', status: 'refunded', amount: 500 },
    { order_id: 108, customer_id: 'C7', status: 'paid', amount: 210 },
    { order_id: 109, customer_id: 'C2', status: 'paid', amount: 180 },
    { order_id: 110, customer_id: 'C5', status: 'paid', amount: 260 },
  ],
  accounts: [
    { id: 'A1', company: 'Northstar Ops', region: 'NA' },
    { id: 'A2', company: 'Harbor Systems', region: 'NA' },
    { id: 'A3', company: 'Beacon EU', region: 'EU' },
    { id: 'A4', company: 'Delta Ops', region: 'APAC' },
    { id: 'A5', company: 'Ember Health EU', region: 'EU' },
    { id: 'A6', company: 'Falcon Labs', region: 'NA' },
    { id: 'A7', company: 'Grove APAC', region: 'APAC' },
  ],
  invoices: [
    { invoice_id: 'INV-1', customer_id: 'A1', amount: 500, discount: 50, paid: 1 },
    { invoice_id: 'INV-2', customer_id: 'A1', amount: 350, discount: 0, paid: 1 },
    { invoice_id: 'INV-3', customer_id: 'A2', amount: 900, discount: 100, paid: 1 },
    { invoice_id: 'INV-4', customer_id: 'A3', amount: 420, discount: 0, paid: 1 },
    { invoice_id: 'INV-5', customer_id: 'A4', amount: 700, discount: 120, paid: 1 },
    { invoice_id: 'INV-6', customer_id: 'A5', amount: 300, discount: 0, paid: 1 },
    { invoice_id: 'INV-7', customer_id: 'A5', amount: 260, discount: 10, paid: 1 },
    { invoice_id: 'INV-8', customer_id: 'A6', amount: 900, discount: 0, paid: 0 },
    { invoice_id: 'INV-9', customer_id: 'A7', amount: 580, discount: 0, paid: 1 },
    { invoice_id: 'INV-10', customer_id: 'A3', amount: 1000, discount: 0, paid: 0 },
  ],
};

/** Q1-Q4 assignment, published verbatim from the content pack (§1.3). */
export const SQL_CAPSTONE_QUESTIONS: SqlCapstoneQuestion[] = [
  {
    id: 'q1',
    title: 'Q1 — Retention gap audit',
    spec: 'List every customer, including customers with no paid orders. Columns: id, name, region, paid_order_count. Count only paid orders; customers with none must show 0, not disappear and not show NULL. Sort by id ascending.',
    requiredColumns: ['id', 'name', 'region', 'paid_order_count'],
  },
  {
    id: 'q2',
    title: 'Q2 — Regional paid revenue',
    spec: "For each region, show region, paid_orders, total_revenue from paid orders only, excluding customers whose region is NULL. Keep only regions with total paid revenue of at least $500 — this is Finance's reporting floor: below it, a region is reviewed manually rather than reported. Sort by total_revenue descending, then region ascending.",
    requiredColumns: ['region', 'paid_orders', 'total_revenue'],
  },
  {
    id: 'q3',
    title: 'Q3 — Paid revenue per account (CTE)',
    spec: 'Using a CTE that pre-aggregates invoices before joining, list every account with id, company, region, paid_revenue_to_date, where paid revenue is the sum of amount - discount over paid invoices only. Accounts with no paid invoices show 0. Sort by region, then paid_revenue_to_date descending, then id. (Paid revenue to date — not lifetime value.)',
    requiredColumns: ['id', 'company', 'region', 'paid_revenue_to_date'],
  },
  {
    id: 'q4',
    title: 'Q4 — Regional leaderboard',
    spec: 'Rank accounts within their region by paid revenue to date, highest first, as regional_rank, using ROW_NUMBER() OVER (PARTITION BY …). Include every account — zero-revenue accounts rank last in their region, they do not vanish. Ties must break deterministically. Columns: id, company, region, paid_revenue_to_date, regional_rank. Sort by region, then regional_rank.',
    requiredColumns: ['id', 'company', 'region', 'paid_revenue_to_date', 'regional_rank'],
  },
];

/** Reference query pack — used by QA/tests to prove a full-marks path exists. */
export const SQL_CAPSTONE_REFERENCE_QUERIES: Record<SqlCapstoneQuestion['id'], string> = {
  q1: `SELECT c.id, c.name, c.region, COUNT(o.order_id) AS paid_order_count
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id, c.name, c.region
ORDER BY id ASC;`,
  q2: `SELECT c.region, COUNT(o.order_id) AS paid_orders, SUM(o.amount) AS total_revenue
FROM customers AS c
INNER JOIN orders AS o ON o.customer_id = c.id
WHERE o.status = 'paid' AND c.region IS NOT NULL
GROUP BY c.region
HAVING SUM(o.amount) >= 500
ORDER BY total_revenue DESC, region ASC;`,
  q3: `WITH paid_totals AS (
  SELECT customer_id, SUM(amount - discount) AS paid_revenue
  FROM invoices
  WHERE paid = 1
  GROUP BY customer_id
)
SELECT a.id, a.company, a.region, COALESCE(p.paid_revenue, 0) AS paid_revenue_to_date
FROM accounts AS a
LEFT JOIN paid_totals AS p ON p.customer_id = a.id
ORDER BY region ASC, paid_revenue_to_date DESC, id ASC;`,
  q4: `WITH paid_totals AS (
  SELECT customer_id, SUM(amount - discount) AS paid_revenue
  FROM invoices
  WHERE paid = 1
  GROUP BY customer_id
)
SELECT a.id, a.company, a.region, COALESCE(p.paid_revenue, 0) AS paid_revenue_to_date,
  ROW_NUMBER() OVER (PARTITION BY a.region ORDER BY COALESCE(p.paid_revenue, 0) DESC, a.id ASC) AS regional_rank
FROM accounts AS a
LEFT JOIN paid_totals AS p ON p.customer_id = a.id
ORDER BY region ASC, regional_rank ASC;`,
};

export type SqlQueryPack = Record<SqlCapstoneQuestion['id'], string>;

export function serializeSqlQueryPack(queries: SqlQueryPack): string {
  return SQL_CAPSTONE_QUESTIONS.map(
    (q) => `-- ${q.id.toUpperCase()}: ${q.title}\n${queries[q.id].trim()}`
  ).join('\n\n');
}

/** Parse a submitted artefact back into Q1-Q4. Accepts the serialized
 *  "-- Q1" headed format the player produces. */
export function parseSqlQueryPack(artefactText: string): SqlQueryPack {
  const pack: SqlQueryPack = { q1: '', q2: '', q3: '', q4: '' };
  const parts = artefactText.split(/^--\s*Q([1-4])\b.*$/im);
  // split yields [before, '1', body, '2', body, ...]
  for (let i = 1; i + 1 < parts.length; i += 2) {
    const id = `q${parts[i]}` as SqlCapstoneQuestion['id'];
    pack[id] = parts[i + 1].trim();
  }
  return pack;
}

export interface SqlCapstoneCheck {
  criterion: string;
  label: string;
  passed: boolean;
  points: number;
  maxPoints: number;
  detail: string;
}

export interface SqlCapstoneEvaluation {
  breakdown: Array<{ criterion: string; earned: number; max: number; passed: boolean }>;
  checks: SqlCapstoneCheck[];
  queryErrors: Partial<Record<SqlCapstoneQuestion['id'], string>>;
}

const CRITERIA = {
  correctness: 'Query correctness & explicit columns',
  joinNull: 'JOIN & NULL retention hygiene',
  aggregation: 'Aggregation discipline (WHERE vs HAVING)',
  cteWindow: 'CTE isolation & window partitioning',
  reconciliation: 'Data-quality & reconciliation',
  brief: 'Brief communication',
} as const;

function briefHasNumber(brief: string, value: number): boolean {
  const normalized = brief.replace(/[$,]/g, '');
  return new RegExp(`(^|[^0-9])${value}([^0-9]|$)`).test(normalized);
}

/**
 * Execute the query pack against the canonical tables and derive criterion
 * scores from the content-pack marking keys (§1.4). No learner-entered score
 * is read anywhere in this function.
 */
export function evaluateSqlCapstone(queries: SqlQueryPack, brief: string): SqlCapstoneEvaluation {
  const checks: SqlCapstoneCheck[] = [];
  const add = (
    criterion: string,
    label: string,
    passed: boolean,
    points: number,
    detail: string
  ) => checks.push({ criterion, label, passed, points: passed ? points : 0, maxPoints: points, detail });

  const results = {} as Record<SqlCapstoneQuestion['id'], ReturnType<typeof runSqlSandbox>>;
  const queryErrors: SqlCapstoneEvaluation['queryErrors'] = {};
  for (const q of SQL_CAPSTONE_QUESTIONS) {
    const sql = queries[q.id]?.trim() ?? '';
    results[q.id] = sql
      ? runSqlSandbox(SQL_CAPSTONE_TABLES, sql, [])
      : { columns: [], rows: [], logs: [], results: [], error: 'Query is empty.' };
    if (results[q.id].error) queryErrors[q.id] = results[q.id].error;
  }
  const text = (id: SqlCapstoneQuestion['id']) => (queries[id] ?? '').toLowerCase();
  const allText = SQL_CAPSTONE_QUESTIONS.map((q) => text(q.id)).join('\n');

  // --- Criterion 1: query correctness & explicit columns (20) ---
  for (const q of SQL_CAPSTONE_QUESTIONS) {
    const r = results[q.id];
    add(CRITERIA.correctness, `${q.id.toUpperCase()} runs against the seeded tables`, !r.error, 2,
      r.error ? `Error: ${r.error}` : `${r.rows.length} rows returned.`);
    add(CRITERIA.correctness, `${q.id.toUpperCase()} uses explicit columns (no SELECT *)`,
      !/select\s+\*/i.test(queries[q.id] ?? '') && (queries[q.id] ?? '').trim().length > 0, 1,
      'Name every output column; SELECT * hides schema drift.');
    const missing = q.requiredColumns.filter((c) => !r.columns.includes(c));
    add(CRITERIA.correctness, `${q.id.toUpperCase()} returns ${q.requiredColumns.join(', ')}`,
      !r.error && missing.length === 0, 1,
      missing.length ? `Missing: ${missing.join(', ')}.` : 'All required columns present.');
    add(CRITERIA.correctness, `${q.id.toUpperCase()} has a deterministic ORDER BY`,
      /\border\s+by\b/i.test(queries[q.id] ?? ''), 1, 'Unstable sorts make results unrepeatable.');
  }

  // --- Criterion 2: JOIN & NULL retention hygiene (20) — Q1 row set is the core gate ---
  const q1Rows = results.q1.rows;
  const q1Count = (id: string) => q1Rows.find((r) => r.id === id)?.paid_order_count;
  add(CRITERIA.joinNull, 'Q1 uses LEFT JOIN so zero-order customers survive',
    /\bleft\s+join\b/.test(text('q1')), 4, 'An INNER JOIN silently hides zero-order customers (6 rows, not 8).');
  add(CRITERIA.joinNull, 'Q1 returns all 8 customers, C3 and C8 at paid_order_count 0',
    !results.q1.error && q1Rows.length === 8 &&
      Number(q1Count('C3')) === 0 && Number(q1Count('C8')) === 0,
    8, `Expected 8 rows with Cedar Labs and Harbor Bio at 0; got ${q1Rows.length} rows. COUNT(*) would wrongly give them 1.`);
  // Note: content pack §1.4 lists C6 = 2, but its own seed gives Falcon Ops
  // 1 paid + 1 refunded order (and Q2 NA paid_orders = 3 confirms 1 paid).
  // Execution truth governs: paid_order_count for C6 is 1.
  add(CRITERIA.joinNull, 'Q1 counts paid orders only (C6 = 1, refund not counted) and keeps C7 NULL region',
    Number(q1Count('C6')) === 1 &&
      q1Rows.some((r) => r.id === 'C7' && r.region === null && Number(r.paid_order_count) === 1),
    4, 'Falcon Ops has 1 paid + 1 refunded; Grove Works appears with region NULL.');
  add(CRITERIA.joinNull, 'NULL tested with IS NULL / IS NOT NULL, never = NULL',
    !/(=|!=|<>)\s*null\b/.test(allText) && /\bis\s+(not\s+)?null\b/.test(allText), 4,
    'Comparison to NULL with = never matches; use IS NULL / IS NOT NULL.');

  // --- Criterion 3: aggregation discipline (20) — Q2 values are the core gate ---
  const q2Rows = results.q2.rows;
  const regionRow = (region: string) => q2Rows.find((r) => r.region === region);
  add(CRITERIA.aggregation, "Q2 filters status = 'paid' in WHERE (before GROUP BY)",
    /where[\s\S]*status\s*=\s*'paid'/.test(text('q2').split(/group\s+by/)[0]), 5,
    'The refunded $500 must be removed before aggregation (including it makes NA 2000).');
  add(CRITERIA.aggregation, 'Q2 excludes NULL region with IS NOT NULL and groups by region',
    /region\s+is\s+not\s+null/.test(text('q2')) && /group\s+by[\s\S]*region/.test(text('q2')), 3,
    'Grove Works’ $210 is excluded from regions and counted in the reconciliation.');
  add(CRITERIA.aggregation, 'Q2 returns exactly NA (3 orders, 1500) and EU (4 orders, 1000)',
    !results.q2.error && q2Rows.length === 2 &&
      Number(regionRow('NA')?.total_revenue) === 1500 && Number(regionRow('NA')?.paid_orders) === 3 &&
      Number(regionRow('EU')?.total_revenue) === 1000 && Number(regionRow('EU')?.paid_orders) === 4,
    7, `Got ${q2Rows.map((r) => `${r.region}=${r.total_revenue}`).join(', ') || 'no rows'}. APAC 450 falls below the floor.`);
  add(CRITERIA.aggregation, 'Q2 applies the $500 Finance floor in HAVING',
    /\bhaving\b[\s\S]*>=\s*500/.test(text('q2')), 2, 'HAVING filters buckets after SUM; WHERE cannot.');
  add(CRITERIA.aggregation, 'Brief treats the $500 floor as a reporting rule, not a performance judgement',
    briefHasNumber(brief, 500) && /\b(floor|reporting|reviewed manually|manual review)\b/i.test(brief), 3,
    'Below the floor a region is reviewed manually rather than reported — say so.');

  // --- Criterion 4: CTE isolation & window partitioning (20) — Q3/Q4 values are the core gate ---
  const q3Rows = results.q3.rows;
  const revenueOf = (rows: SqlTableRow[], id: string) =>
    rows.find((r) => r.id === id)?.paid_revenue_to_date;
  add(CRITERIA.cteWindow, 'Q3 pre-aggregates paid invoices in a WITH CTE before joining',
    /\bwith\b[\s\S]*\bas\s*\(/.test(text('q3')) && /paid\s*=\s*1/.test(text('q3')), 5,
    'Aggregate to one row per account first, so fan-out cannot double-count.');
  add(CRITERIA.cteWindow, 'Q3 values correct: A6 at 0, discounts applied, unpaid excluded, total 3730',
    !results.q3.error && q3Rows.length === 7 &&
      Number(revenueOf(q3Rows, 'A1')) === 800 && Number(revenueOf(q3Rows, 'A2')) === 800 &&
      Number(revenueOf(q3Rows, 'A3')) === 420 && Number(revenueOf(q3Rows, 'A6')) === 0 &&
      q3Rows.reduce((sum, r) => sum + Number(r.paid_revenue_to_date ?? 0), 0) === 3730,
    5, 'A1 800 not 850, A2 800 not 900 (discounts), A3 420 not 1420 (unpaid excluded), A6 present at 0.');
  add(CRITERIA.cteWindow, 'Q4 ranks with ROW_NUMBER() PARTITION BY region',
    /row_number\s*\(\s*\)\s*over\s*\(\s*partition\s+by/.test(text('q4')), 4,
    'Ranks reset per region while row detail is preserved (7 rows out, not 3).');
  add(CRITERIA.cteWindow, 'Q4 window ORDER BY has a deterministic tie-breaker',
    /over\s*\([\s\S]*?order\s+by[\s\S]*?,/.test(text('q4')), 3,
    'NA ties at 800 and APAC at 580; add id ASC as the second sort key.');
  const q4Rows = results.q4.rows;
  const rankOf = (id: string) => q4Rows.find((r) => r.id === id)?.regional_rank;
  add(CRITERIA.cteWindow, 'Q4 ranks correct incl. ties broken by id and A6 ranked last in NA',
    !results.q4.error && q4Rows.length === 7 &&
      Number(rankOf('A1')) === 1 && Number(rankOf('A2')) === 2 && Number(rankOf('A6')) === 3 &&
      Number(rankOf('A5')) === 1 && Number(rankOf('A3')) === 2 &&
      Number(rankOf('A4')) === 1 && Number(rankOf('A7')) === 2,
    3, 'NA: A1, A2, A6 · EU: A5, A3 · APAC: A4, A7.');

  // --- Criterion 5: data-quality & reconciliation (10) ---
  add(CRITERIA.reconciliation, 'Brief reconciles reported regions: $2,500 reported of $3,160 grand paid',
    briefHasNumber(brief, 2500) && briefHasNumber(brief, 3160), 4,
    'NA 1500 + EU 1000 = 2500 reported; grand paid total is 3160.');
  add(CRITERIA.reconciliation, 'Brief names the $660 difference (APAC $450 + NULL-region $210)',
    briefHasNumber(brief, 660) || (briefHasNumber(brief, 450) && briefHasNumber(brief, 210)), 3,
    'Reconciliation explains exclusions; it never plugs them.');
  add(CRITERIA.reconciliation, 'Brief counts excluded rows (1 refunded, NULL-region customer, unpaid invoices)',
    /\brefund/i.test(brief) && /\bnull\b/i.test(brief) && /\bunpaid\b/i.test(brief), 3,
    'Excluded rows are counted and explained, not hidden.');

  // --- Criterion 6: brief communication (10) — length + named evidence, not keyword scoring ---
  const words = brief.trim().split(/\s+/).filter(Boolean).length;
  add(CRITERIA.brief, 'Brief is 300–500 words', words >= 300 && words <= 500, 4,
    `Currently ${words} words.`);
  add(CRITERIA.brief, 'Brief names the evidence from your own results (C3/C8 zero-order, C7 NULL region)',
    /\bC3\b/.test(brief) && /\bC8\b/.test(brief) && /\bC7\b/.test(brief), 3,
    'Name Cedar Labs, Harbor Bio and Grove Works from your Q1 result.');
  add(CRITERIA.brief, 'Brief states the A6 zero-revenue and tie-breaker decisions',
    /\bA6\b/.test(brief) && /\btie/i.test(brief), 3,
    'Falcon Labs ranks last in NA at 0; ties break deterministically by id.');

  const weights: Array<[string, number]> = [
    [CRITERIA.correctness, 20],
    [CRITERIA.joinNull, 20],
    [CRITERIA.aggregation, 20],
    [CRITERIA.cteWindow, 20],
    [CRITERIA.reconciliation, 10],
    [CRITERIA.brief, 10],
  ];
  const breakdown = weights.map(([criterion, max]) => {
    const earned = Math.min(
      max,
      checks.filter((c) => c.criterion === criterion).reduce((sum, c) => sum + c.points, 0)
    );
    return { criterion, earned, max, passed: earned >= max / 2 };
  });

  return { breakdown, checks, queryErrors };
}

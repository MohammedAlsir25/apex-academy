import { expect, test } from '@playwright/test';
import { SQL_COURSE } from '../../lib/courses/sql';
import {
  evaluateSqlCapstone,
  parseSqlQueryPack,
  serializeSqlQueryPack,
  SQL_CAPSTONE_REFERENCE_QUERIES,
} from '../../lib/sql-capstone';
import { evaluateRubricPass, getCapstoneRubric } from '../../lib/capstone-rubrics';

// SQL-01/02/03 regression checks. The evaluator is the same code the
// certificate API runs server-side, so these assertions cover the mint gate.

const PASSING_BRIEF = `Q1 uses a LEFT JOIN with the paid condition inside the ON clause, so C3 Cedar Labs and C8 Harbor Bio stay visible with a paid_order_count of zero instead of disappearing, while C7 Grove Works appears with a NULL region that I test with IS NULL rather than equals NULL. Zero paid orders are a retention signal to audit, not proof of churn, so the brief claims only that C3 and C8 need follow-up. Explicit columns keep every result stable if the tables gain fields later. In Q2 the WHERE clause removes the refunded order before GROUP BY, so the refunded 500 never inflates regional revenue, and region IS NOT NULL excludes the NULL-region customer from the regional buckets. HAVING then applies the 500 Finance reporting floor after SUM, which is a reporting rule rather than a performance judgement, because regions below the floor are reviewed manually instead of reported. The reported regions are NA at 1500 and EU at 1000, which sum to 2500, while the grand paid total across all nine paid orders is 3160. The difference of 660 is APAC at 450 below the floor plus the NULL-region 210, and the excluded rows are counted openly: one refunded order, one NULL-region customer, and two unpaid invoices in the account queries. For Q3 the CTE pre-aggregates paid invoices to one row per account before joining, which prevents join fan-out double-counting, applies discounts through amount minus discount, and the LEFT JOIN keeps A6 Falcon Labs visible at zero paid revenue to date. Q4 partitions ROW_NUMBER by region and breaks ties deterministically by id, because NA ties at 800 and APAC ties at 580, so ranks must not swap between runs, and A6 ranks last in NA rather than vanishing. Paid revenue to date is not lifetime value, and every number in this brief traces back to a query result in the pack, with exclusions named rather than plugged.`;

test('SQL capstone: reference query pack scores 100 by execution', () => {
  const evaluation = evaluateSqlCapstone(SQL_CAPSTONE_REFERENCE_QUERIES, PASSING_BRIEF);
  expect(evaluation.checks.filter((c) => !c.passed)).toEqual([]);
  const rubric = getCapstoneRubric('sql-relational-mastery')!;
  const gate = evaluateRubricPass(rubric, evaluation.breakdown);
  expect(gate).toEqual({ total: 100, passed: true, coreFailures: [] });
});

test('SQL capstone: empty queries score 0 — typed scores cannot mint', () => {
  const evaluation = evaluateSqlCapstone(
    { q1: '', q2: '', q3: '', q4: '' },
    PASSING_BRIEF
  );
  const rubric = getCapstoneRubric('sql-relational-mastery')!;
  const gate = evaluateRubricPass(rubric, evaluation.breakdown);
  expect(gate.passed).toBe(false);
  expect(gate.coreFailures.length).toBe(4);
});

test('SQL capstone: INNER JOIN Q1 and refund-included Q2 fail their core gates', () => {
  const evaluation = evaluateSqlCapstone(
    {
      ...SQL_CAPSTONE_REFERENCE_QUERIES,
      q1: SQL_CAPSTONE_REFERENCE_QUERIES.q1.replace('LEFT JOIN', 'INNER JOIN'),
      q2: SQL_CAPSTONE_REFERENCE_QUERIES.q2.replace("o.status = 'paid' AND ", ''),
    },
    PASSING_BRIEF
  );
  const byCriterion = new Map(evaluation.breakdown.map((b) => [b.criterion, b.earned]));
  expect(byCriterion.get('JOIN & NULL retention hygiene')).toBeLessThan(10);
  expect(byCriterion.get('Aggregation discipline (WHERE vs HAVING)')).toBeLessThan(20);
});

test('SQL capstone: query pack serializes and parses back', () => {
  const parsed = parseSqlQueryPack(serializeSqlQueryPack(SQL_CAPSTONE_REFERENCE_QUERIES));
  expect(parsed.q1).toContain('LEFT JOIN');
  expect(parsed.q4).toContain('ROW_NUMBER()');
});

test('SQL quizzes: 3 per lesson, correct answers distributed', () => {
  const distribution = [0, 0, 0];
  for (const mod of SQL_COURSE.modules) {
    expect(mod.knowledgeChecks, mod.id).toHaveLength(3);
    for (const check of mod.knowledgeChecks!) {
      expect(check.options).toHaveLength(3);
      distribution[check.correctIndex] += 1;
    }
  }
  expect(distribution).toEqual([12, 15, 9]);
});

test('SQL course page: honest assessment copy, no untaught topics', async ({ page }) => {
  await page.goto('/courses/sql-relational-mastery');
  const body = page.locator('body');
  await expect(body).toContainText('How Lesson 12 is marked');
  await expect(body).toContainText('marked by executing your queries');
  await expect(body).not.toContainText('Query Optimization');
  await expect(body).not.toContainText('Mentor Rubric');
  await expect(body).not.toContainText('get it graded');
});

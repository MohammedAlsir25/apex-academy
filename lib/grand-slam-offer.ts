import type { RubricCriterion } from './curriculum-types';

export interface ValueEquationLever {
  id: 'dream-outcome' | 'likelihood' | 'time-delay' | 'effort';
  formulaPosition: 'Maximize (Numerator)' | 'Minimize (Denominator)';
  label: string;
  headline: string;
  detail: string;
}

export interface ValueStackBonus {
  id: 'readme_template' | 'rubric_preflight' | 'employer_share_kit';
  number: string;
  title: string;
  subtitle: string;
  standaloneValueUsd: number;
  deliverableFormat: string;
  description: string;
  previewTitle: string;
  previewSnippet: string;
}

export interface CohortWindowInfo {
  cohortLabel: string;
  deadlineLabel: string;
  daysRemaining: number;
  urgencySummary: string;
  scarcityNote: string;
}

export const VALUE_EQUATION_LEVERS: ValueEquationLever[] = [
  {
    id: 'dream-outcome',
    formulaPosition: 'Maximize (Numerator)',
    label: 'Dream Outcome',
    headline: 'Ship a job-ready capstone portfolio fast',
    detail:
      'Graduate with a documented production build, rubric transcript, and cryptographic employer verification link—never another passive video completion badge.',
  },
  {
    id: 'likelihood',
    formulaPosition: 'Maximize (Numerator)',
    label: 'Perceived Likelihood',
    headline: '100-point rubric + live sandbox assertions',
    detail:
      'Every milestone passes automated browser tests before advancing, culminating in a transparent 100-point Mentor Rubric (>= 80 required to graduate).',
  },
  {
    id: 'time-delay',
    formulaPosition: 'Minimize (Denominator)',
    label: 'Time Delay',
    headline: 'Code Lesson 01 in seconds—zero setup',
    detail:
      'Skip environment setup, package installs, and local dependency errors. Launch Python, SQL, Prompt, or TypeScript labs straight in your browser.',
  },
  {
    id: 'effort',
    formulaPosition: 'Minimize (Denominator)',
    label: 'Effort & Sacrifice',
    headline: 'Piece-by-piece scaffolding + ready templates',
    detail:
      'Progressive hints, architecture diagrams, downloadable README case studies, and pre-flight audit checklists eliminate blank-page paralysis.',
  },
];

export const VALUE_STACK_BONUSES: ValueStackBonus[] = [
  {
    id: 'readme_template',
    number: '01',
    title: 'Capstone Case Study README Template',
    subtitle: 'Turn your Module 12 submission into a recruiter-ready GitHub dossier.',
    standaloneValueUsd: 49,
    deliverableFormat: 'Downloadable .md',
    description:
      'Pre-structured architecture brief covering problem statement, edge-case guards, rubric metrics, and verified skill tags—auto-filled inside Lesson 12.',
    previewTitle: 'CAPSTONE-CASE-STUDY.md',
    previewSnippet: `# Expense & Telemetry CLI — Production Case Study
> Verified via Apex Academy · Passing Rubric Target: >= 80/100

## 1. Architecture & System Overview
Summarize how Modules 01–11 integrate into one production module...

## 2. Edge-Case Guards & Test Coverage
- Input schema & null-state validation
- Automated assertion suite results

## 3. Verified Deliverables & Live Repository
- Repository / Live Demo: https://github.com/...
- Credential Lookup ID: APEX-2026-...`,
  },
  {
    id: 'rubric_preflight',
    number: '02',
    title: '100-Point Pre-Flight Rubric Audit Checklist',
    subtitle: 'Eliminate guesswork before submitting Module 12 for grading.',
    standaloneValueUsd: 39,
    deliverableFormat: 'Interactive Audit',
    description:
      'Self-check every weighted rubric criterion, keyword coverage requirement, and minimum architectural brief threshold before clicking Submit.',
    previewTitle: 'PREFLIGHT-RUBRIC-AUDIT.md',
    previewSnippet: `[ ] System Correctness & Modularity (35 pts)
    Verify all 11 prior sandbox milestones passed without skipped assertions.
[ ] Edge-Case & Resilience Documentation (35 pts)
    Explicitly explain error handling, validation, and boundary behavior.
[ ] Architecture Brief & Deliverable Link (30 pts)
    Confirm >= 20 substantive words + working repository or case-study URL.
Target Threshold: >= 80 / 100 to mint Verified Certificate & Transcript.`,
  },
  {
    id: 'employer_share_kit',
    number: '03',
    title: 'Employer Verification & LinkedIn Share Kit',
    subtitle: 'Present your credential with direct proof hiring managers can audit in 5 seconds.',
    standaloneValueUsd: 59,
    deliverableFormat: 'Copy-Ready Script',
    description:
      'Ready-to-paste LinkedIn post and hiring-manager summary embedding your verified rubric score, shipped deliverables, and one-click ?verify= lookup URL.',
    previewTitle: 'EMPLOYER-PROOF-SCRIPT.txt',
    previewSnippet: `I just shipped my verified capstone at Apex Academy:
"Production Expense Tracker CLI & Automated Test Suite" (Rubric: 96/100).

Instead of passive multiple-choice quizzes, every milestone ran automated
test assertions and a 100-point engineering rubric.

Inspect deliverables & verify authenticity directly:
https://apexacademy.dev/?verify=APEX-2026-PYTH-...`,
  },
];

export const TOTAL_BONUS_STACK_VALUE_USD = VALUE_STACK_BONUSES.reduce(
  (sum, item) => sum + item.standaloneValueUsd,
  0
);

export const CAPSTONE_SHIP_GUARANTEE = {
  badgeLabel: '30-Day Risk Reversal',
  headline: 'Conditional 30-Day Capstone Ship Guarantee',
  shortPromise:
    'Try Lessons 01–03 free. Ship your 12-lesson capstone within 30 days—or get priority rubric coaching until you pass, or a 100% refund.',
  conditions: [
    'Test Lessons 01–03 free in your browser before upgrading so you verify the sandbox fit first.',
    'Complete the 12 progressive milestones and submit your Module 12 capstone brief within 30 days of purchase.',
    'If priority rubric coaching still leaves you without a verified passing capstone artifact (>= 80/100), request a full 100% refund.',
  ],
};

const UTC_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const UTC_SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Deterministic UTC anchor used during SSR and initial client hydration before
 * client-side effects refresh to the learner's live browser clock.
 */
export const SSR_COHORT_ANCHOR_DATE = new Date('2026-12-01T00:00:00.000Z');

/**
 * Deterministic UTC calendar cohort calculation.
 */
export function getActiveCohortWindow(
  referenceDate: Date = SSR_COHORT_ANCHOR_DATE
): CohortWindowInfo {
  const year = referenceDate.getUTCFullYear();
  const monthIdx = referenceDate.getUTCMonth();
  const day = referenceDate.getUTCDate();
  const lastDayOfMonth = new Date(Date.UTC(year, monthIdx + 1, 0)).getUTCDate();
  const daysRemaining = Math.max(1, lastDayOfMonth - day);

  const fullMonth = UTC_MONTH_NAMES[monthIdx] ?? 'Current';
  const shortMonth = UTC_SHORT_MONTH_NAMES[monthIdx] ?? 'Cur';
  const cohortLabel = `${fullMonth} ${year} Cohort`;
  const deadlineLabel = `${shortMonth} ${lastDayOfMonth}, ${year}`;

  return {
    cohortLabel: `${fullMonth} ${year} Self-Paced`,
    deadlineLabel: 'Start anytime',
    daysRemaining,
    urgencySummary: 'Self-paced access · Verify fit free in Lessons 01–03 first',
    scarcityNote:
      'Take your time—every lesson opens in your browser with zero setup so you can confirm the learning experience before subscribing.',
  };
}

export function buildCapstoneReadmeMarkdown(input: {
  courseTitle: string;
  track: string;
  capstoneTitle: string;
  capstoneSummary?: string;
  deliverables?: string[];
  outcomes?: string[];
  rubricCriteria?: RubricCriterion[];
  artifactUrl?: string;
  rubricScore?: number;
  verificationCode?: string;
}): string {
  const deliverablesList =
    input.deliverables && input.deliverables.length > 0
      ? input.deliverables.map((d) => `- [x] ${d}`).join('\n')
      : '- [x] Core production capstone deliverable\n- [x] Verified edge-case & regression test suite';

  const outcomesList =
    input.outcomes && input.outcomes.length > 0
      ? input.outcomes.map((o) => `- ${o}`).join('\n')
      : '- Production architecture & verification';

  const rubricList =
    input.rubricCriteria && input.rubricCriteria.length > 0
      ? input.rubricCriteria
          .map((c) => `- **${c.criterion}** (${c.weight} pts): ${c.targetDescription}`)
          .join('\n')
      : '- **System Correctness & Architecture** (100 pts total, >= 80 required to pass)';

  const summaryBlock =
    input.capstoneSummary && input.capstoneSummary.trim().length > 0
      ? input.capstoneSummary.trim()
      : 'Describe how your 12 scaffolded milestones connect into one reliable production workflow, including input validation, edge-case guards, and measurable output metrics.';

  return `# ${input.capstoneTitle}

> **Course:** ${input.courseTitle} (${input.track})  
> **Program:** Apex Academy Incremental Capstone Track${
    input.rubricScore !== undefined ? `  \n> **Rubric Score:** ${input.rubricScore}/100` : ''
  }${
    input.verificationCode
      ? `  \n> **Verification ID:** \`${input.verificationCode}\``
      : ''
  }

---

## 1. Architecture & Implementation Summary

${summaryBlock}

## 2. Shipped Deliverables

${deliverablesList}

## 3. Verified Technical Outcomes

${outcomesList}

## 4. 100-Point Mentor Rubric Criteria

${rubricList}

## 5. Artifact & Employer Verification

- **Live Repository / Demo URL:** ${input.artifactUrl?.trim() || 'https://github.com/your-handle/your-capstone-repo'}
- **Public Verification Registry:** ${
    input.verificationCode
      ? `Verify ID \`${input.verificationCode}\` in Apex Academy Certificates`
      : 'Issued automatically upon passing the Module 12 rubric (>= 80/100)'
  }
`;
}

export function buildPreflightChecklistMarkdown(input: {
  courseTitle: string;
  capstoneTitle: string;
  rubricCriteria?: RubricCriterion[];
}): string {
  const criteriaBlock =
    input.rubricCriteria && input.rubricCriteria.length > 0
      ? input.rubricCriteria
          .map(
            (c) =>
              `- [ ] **${c.criterion} (${c.weight} pts)** — ${c.targetDescription}${
                c.requiredKeywordHints?.length
                  ? ` *(Suggested concepts: ${c.requiredKeywordHints.join(', ')})*`
                  : ''
              }`
          )
          .join('\n')
      : '- [ ] **Core Architecture & Correctness (100 pts)** — Confirm all milestone requirements pass.';

  return `# Pre-Flight Rubric Self-Audit · ${input.courseTitle}
Capstone: ${input.capstoneTitle}
Passing Threshold: >= 80 / 100 points + >= 20 substantive words

## Prerequisite Milestones
- [ ] Completed Lessons 01–11 sandbox assertions and concept checks cleanly
- [ ] Attached a valid HTTPS repository or live case study URL (optional but recommended for hiring panels)

## Weighted Rubric Criteria
${criteriaBlock}

## Final Brief Check
- [ ] Architecture brief is at least 20 words and explains concrete trade-offs, edge-case guards, and measurable outcomes
`;
}

export function buildEmployerSharePost(input: {
  learnerName?: string;
  courseTitle: string;
  track: string;
  capstoneTitle: string;
  rubricScore: number;
  verificationCode: string;
  verifyUrl?: string;
}): string {
  const verifyTarget =
    input.verifyUrl || `https://apexacademy.dev/?verify=${encodeURIComponent(input.verificationCode)}`;

  return `I just shipped my verified ${input.track} capstone through Apex Academy:

Project: ${input.capstoneTitle}
Course: ${input.courseTitle}
Mentor Rubric Score: ${input.rubricScore}/100
Verification ID: ${input.verificationCode}

Every milestone was built incrementally with automated browser test assertions and graded against a 100-point rubric.

Verify my credential & inspect deliverables directly:
${verifyTarget}`;
}

export function downloadMarkdownFile(filename: string, content: string): void {
  if (typeof window === 'undefined') return;
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

import type { RubricCriterion } from './curriculum-types';

export interface HowItWorksPoint {
  id: 'dream-outcome' | 'likelihood' | 'time-delay' | 'effort';
  label: string;
  headline: string;
  detail: string;
}

export interface IncludedTemplate {
  id: 'readme_template' | 'rubric_preflight' | 'employer_share_kit';
  number: string;
  title: string;
  subtitle: string;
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

export const HOW_IT_WORKS_POINTS: HowItWorksPoint[] = [
  {
    id: 'dream-outcome',
    label: 'What you build',
    headline: 'Finish a project you can show people',
    detail:
      'You finish with a working project, a written case study of how you built it, and a certificate link anyone can check — not just a video-completion badge.',
  },
  {
    id: 'likelihood',
    label: 'How grading works',
    headline: 'Automatic checks + a final project scored out of 100',
    detail:
      'Many lessons check your work automatically in the browser. In Lesson 12, your submitted final-project summary is scored automatically against a published 100-point checklist; 80 or more passes. There is no human examiner marking it.',
  },
  {
    id: 'time-delay',
    label: 'Start immediately',
    headline: 'Start Lesson 1 in your browser — nothing to install',
    detail:
      'No software to install and no accounts to configure first: the Python, SQL, prompt and TypeScript exercises run in a practice workspace in your browser.',
  },
  {
    id: 'effort',
    label: 'Step-by-step support',
    headline: 'Step-by-step lessons + ready-made templates',
    detail:
      'Hints when you are stuck, diagrams, a case-study template and a pre-submission checklist, so you never face a blank page.',
  },
];

export const INCLUDED_TEMPLATES: IncludedTemplate[] = [
  {
    id: 'readme_template',
    number: '01',
    title: 'Final-Project Case Study Template',
    subtitle: 'Turn your Lesson 12 project into a clear write-up you can share.',
    deliverableFormat: 'Downloadable .md',
    description:
      'A ready-made structure covering the problem, how you handled edge cases, your score and your skills — filled in during Lesson 12.',
    previewTitle: 'FINAL-PROJECT-CASE-STUDY.md',
    previewSnippet: `# Expense & Telemetry CLI — Production Case Study
> Verified via Apex Academy · Pass mark: 80/100 or more

## 1. Architecture & System Overview
Summarize how Lessons 1–11 come together into the finished project...

## 2. Edge-Case Guards & Test Coverage
- Input schema & null-state validation
- Automated assertion suite results

## 3. Finished Work & Live Repository
- Repository / Live Demo: https://github.com/...
- Credential Lookup ID: APEX-2026-...`,
  },
  {
    id: 'rubric_preflight',
    number: '02',
    title: 'Pre-Submission Checklist (100-Point Scoring)',
    subtitle: 'Check your work before you submit Lesson 12 for grading.',
    deliverableFormat: 'Interactive Audit',
    description:
      'Work through each scored criterion yourself before clicking Submit, so there are no surprises.',
    previewTitle: 'PREFLIGHT-SCORING-AUDIT.md',
    previewSnippet: `[ ] System Correctness & Modularity (35 pts)
    Check Lessons 1–11 are complete and their automatic checks pass.
[ ] Edge-Case & Resilience Documentation (35 pts)
    Explicitly explain error handling, validation, and boundary behavior.
[ ] Architecture Brief & Finished work Link (30 pts)
    Confirm >= 20 substantive words + working repository or case-study URL.
Pass mark: 80/100 or more to earn your verified certificate.`,
  },
  {
    id: 'employer_share_kit',
    number: '03',
    title: 'Certificate Share Kit',
    subtitle: 'Share your certificate with a link anyone can check.',
    deliverableFormat: 'Copy-Ready Script',
    description:
      'A ready-to-paste LinkedIn post and short summary with your score, your finished work, and your certificate check link.',
    previewTitle: 'EMPLOYER-PROOF-SCRIPT.txt',
    previewSnippet: `I just finished my verified final project at Apex Academy:
"Production Expense Tracker CLI & Automated Test Suite" (SAMPLE score: 88/100).

Instead of passive multiple-choice quizzes, I built the project lesson by
lesson and it was assessed by a structured self-check against a published 100-point rubric.

See the finished work and check the certificate here:
https://apexacademy-app.vercel.app/verify?code=APEX-2026-PYTH-...`,
  },
];

export const CAPSTONE_SHIP_GUARANTEE = {
  badgeLabel: '30-Day Coaching Promise',
  headline: '30-Day Final-Project Coaching Promise',
  shortPromise:
    'If you pay, complete all 12 lessons and submit your Lesson 12 final project within 30 days of paying, but your structured self-check scores below the 80/100 pass mark, email us and we will reply with specific feedback on the criteria you marked down and what to change before you resubmit. This is a coaching promise, not a money-back guarantee — it does not include a refund.',
  conditions: [
    'Try the free lessons first (Lesson 1 with no sign-up, Lessons 2–3 with a free account) so you can check the course fits you before paying.',
    'Complete all 12 lessons and submit your Lesson 12 final-project summary within 30 days of purchase.',
    'If your score is below 80/100, email hello.apexacademyofficial@gmail.com with your course name and score; we reply by email with feedback on the missed criteria so you can revise and resubmit. No refund is included in this promise.',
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
    urgencySummary: 'Self-paced · Lesson 1 free, no sign-up · Lessons 2–3 free with an account',
    scarcityNote:
      'Take your time—every lesson opens in your browser with zero setup so you can confirm the learning experience before paying.',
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
      : '- [x] Core final-project work\n- [x] Edge cases handled and checked';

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
      : 'Describe how your 12 step-by-step lessons connect into one reliable production workflow, including input validation, edge-case guards, and measurable output metrics.';

  return `# ${input.capstoneTitle}

> **Course:** ${input.courseTitle} (${input.track})  
> **Program:** Apex Academy Project-Based Course${
    input.rubricScore !== undefined ? `  \n> **Score:** ${input.rubricScore}/100` : ''
  }${
    input.verificationCode
      ? `  \n> **Verification ID:** \`${input.verificationCode}\``
      : ''
  }

---

## 1. Architecture & Implementation Summary

${summaryBlock}

## 2. Finished Finished work

${deliverablesList}

## 3. Verified Technical Outcomes

${outcomesList}

## 4. 100-Point Published Rubric Criteria (structured self-check)

${rubricList}

## 5. Artifact & Employer Verification

- **Live Repository / Demo URL:** ${input.artifactUrl?.trim() || 'https://github.com/your-handle/your-capstone-repo'}
- **Public Verification Registry:** ${
    input.verificationCode
      ? `Verify ID \`${input.verificationCode}\` in Apex Academy Certificates`
      : 'Issued automatically upon passing the Module 12 scoring checklist (>= 80/100)'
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
      : '- [ ] **Core Architecture & Correctness (100 pts)** — Confirm all lesson requirements pass.';

  return `# Pre-Flight Scoring checklist Self-Audit · ${input.courseTitle}
Final project: ${input.capstoneTitle}
Passing Threshold: >= 80 / 100 points + >= 20 substantive words

## Prerequisite Lessons
- [ ] Completed Lessons 01–11 practice workspace assertions and concept checks cleanly
- [ ] Attached a valid HTTPS repository or live case study URL (optional, but it helps anyone reviewing your work)

## Weighted Scoring checklist Criteria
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
    input.verifyUrl || `https://apexacademy-app.vercel.app/verify?code=${encodeURIComponent(input.verificationCode)}`;

  return `I just finished my verified ${input.track} final project through Apex Academy:

Project: ${input.capstoneTitle}
Course: ${input.courseTitle}
Score: ${input.rubricScore}/100
Verification ID: ${input.verificationCode}

Lessons 1–11 each added one piece, with automatic checks in the browser; the final project was assessed by a structured self-check against a published 100-point rubric.

Verify my credential & inspect finished work directly:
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

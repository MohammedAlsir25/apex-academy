import type { Course, CourseSummary } from './curriculum-types';
import type { BillingCurrency } from './pricing';
import type { CertificateRecord, EnrollmentRecord } from './storage';

/**
 * The Jam Effect: Curate 3 starting tracks on Home arrival instead of overwhelming
 * first-time learners with all 14 courses at once.
 */
export const CURATED_STARTER_IDS = [
  'python-programming-mastery',
  'sql-relational-mastery',
  'prompt-engineering-systems',
] as const;

export const JAM_CURATION_NOTE =
  '3 suggested starting courses, so you do not have to choose from all 14 at once. Lesson 1 of each is free with no sign-up.';

/**
 * Derived price figures (annual effective monthly / per-course), computed from plan prices.
 */
export const PRICE_REFERENCE_ANCHORS = {
  annualEffectiveMonthlyUsd: 12.42,
  annualEffectiveMonthlyAed: 45.75,
  perCourseAnnualUsd: 21.36,
  perCourseAnnualAed: 78.5,
} as const;

export function formatBenchmarkPrice(
  usd: number,
  aed: number,
  currency: BillingCurrency,
  decimals = 0
): string {
  const val = currency === 'AED' ? aed : usd;
  const formatted = val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return currency === 'AED' ? `${formatted} AED` : `$${formatted}`;
}

/**
 * Price Placebo Effect: Institutional rigor signals explaining why Apex Academy
 * credentials hold higher signal than passive video badges.
 */
export const CREDENTIAL_RIGOR_PILLARS: Array<{
  id: string;
  title: string;
  detail: string;
}> = [
  {
    id: 'mentor-rubric',
    title: 'Final project scored out of 100 (80 or more to pass)',
    detail:
      'In Lesson 12 your submitted final-project summary is scored automatically against a published checklist — there is no human examiner. The checklist and a sample scoresheet are published before you pay.',
  },
  {
    id: 'browser-assertions',
    title: 'Automatic checks while you build',
    detail:
      'Many of the 168 lessons run automatic checks in your browser as you work; the rest are guided worksheets or the scored final project. You build the work yourself instead of watching lectures.',
  },
  {
    id: 'certificate-lookup',
    title: 'Certificate anyone can check',
    detail:
      'Every certificate has a unique ID. Anyone with that ID or your share link can look it up on this site and see your name, course, score and issue date.',
  },
];

/**
 * The Because Effect: Concrete "because..." rationale paired directly with
 * pricing toggles, trial buttons, and paywall gates.
 */
export const BECAUSE_RATIONALES = {
  heroFreeStart:
    'No signup and no payment to start—trying a live browser lesson tells you more than any sales page.',
  annualInterval:
    'One Annual payment (366 days) costs about 57% less than 12 Monthly payments (31 days each). Neither auto-renews.',
  freeTrialCta:
    'No card upfront and nothing is charged today. The trial simply expires after 7 days — there is nothing to cancel.',
  paywallLessonsGate:
    'Lessons 4–12 are paid. Apex Plus unlocks them, plus the templates and checklists, across all 14 courses; a single-course purchase unlocks one course.',
  paywallCertificateGate:
    'Certificates are part of the paid plans. The free lessons (Lesson 1 with no sign-up, Lessons 2–3 with a free account) let you check the course before paying.',
  guaranteeNote:
    'Covered by our 30-day final-project coaching promise (conditions apply): complete all 12 lessons, submit within 30 days of paying and your structured self-check scores below 80/100, and we reply by email with feedback on what to fix. Coaching only — no refund is included.',
} as const;

export interface CourseEndowmentSummary {
  completedLessons: number;
  totalLessons: number;
  savedCodeLines: number;
  notesCount: number;
  progressPct: number;
  recipientName: string;
  draftVerificationId: string;
}

function countNonEmptyLines(text: string | undefined): number {
  if (!text) return 0;
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0).length;
}

export function computeCourseEndowment(
  enrollment: EnrollmentRecord | undefined,
  course: Course | CourseSummary,
  learnerName?: string | null
): CourseEndowmentSummary {
  const totalLessons =
    'modules' in course && course.modules.length > 0
      ? course.modules.length
      : 'moduleCount' in course
        ? course.moduleCount
        : 12;

  const moduleEntries = enrollment ? Object.values(enrollment.modules) : [];
  const completedLessons = moduleEntries.filter((m) => m.completed).length;

  let savedCodeLines = 0;
  let notesCount = 0;
  for (const mod of moduleEntries) {
    savedCodeLines += countNonEmptyLines(mod.codeDraft);
    savedCodeLines += countNonEmptyLines(mod.scratchpadCode);
    if (mod.deliverableValues) {
      for (const val of Object.values(mod.deliverableValues)) {
        savedCodeLines += countNonEmptyLines(val);
      }
    }
    notesCount += mod.notes?.length ?? 0;
  }

  const progressPct = Math.round(
    (completedLessons / Math.max(1, totalLessons)) * 100
  );

  const cleanName = learnerName?.trim();
  const recipientName =
    cleanName && cleanName !== 'Guest Preview' ? cleanName : 'Future Graduate';

  const shortTrack = course.track.replace(/[^A-Z]/gi, '').slice(0, 4).toUpperCase() || 'APEX';
  const shortCourse = course.id.replace(/[^A-Z]/gi, '').slice(0, 4).toUpperCase() || 'CAPS';

  return {
    completedLessons,
    totalLessons,
    savedCodeLines,
    notesCount,
    progressPct,
    recipientName,
    draftVerificationId: `APEX-2026-${shortTrack}-${shortCourse}`,
  };
}

export interface AcademyEndowmentSummary {
  completedLessons: number;
  savedCodeLines: number;
  activeCourseCount: number;
  certifiedCount: number;
  bookmarkedCount: number;
  recipientName: string;
}

export function computeAcademyEndowment(
  enrollments: Record<string, EnrollmentRecord>,
  certificates: Record<string, CertificateRecord>,
  bookmarkedCourseIds: string[],
  learnerName?: string | null
): AcademyEndowmentSummary {
  const allEnrollments = Object.values(enrollments);
  let completedLessons = 0;
  let savedCodeLines = 0;

  for (const enr of allEnrollments) {
    for (const mod of Object.values(enr.modules)) {
      if (mod.completed) completedLessons += 1;
      savedCodeLines += countNonEmptyLines(mod.codeDraft);
      savedCodeLines += countNonEmptyLines(mod.scratchpadCode);
      if (mod.deliverableValues) {
        for (const val of Object.values(mod.deliverableValues)) {
          savedCodeLines += countNonEmptyLines(val);
        }
      }
    }
  }

  const cleanName = learnerName?.trim();
  const recipientName =
    cleanName && cleanName !== 'Guest Preview' ? cleanName : 'Learner';

  return {
    completedLessons,
    savedCodeLines,
    activeCourseCount: allEnrollments.length,
    certifiedCount: Object.keys(certificates).length,
    bookmarkedCount: bookmarkedCourseIds.length,
    recipientName,
  };
}

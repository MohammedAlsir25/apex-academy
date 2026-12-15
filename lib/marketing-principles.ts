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
  '3 curated starting paths—chosen so you can launch a working sandbox in 30 seconds without choice overload.';

/**
 * Price Reference Effect: Transparent market & standalone value benchmarks.
 */
export const PRICE_REFERENCE_ANCHORS = {
  standaloneBundleUsd: 1253,
  standaloneBundleAed: 4600,
  bootcampBenchmarkUsd: 2400,
  bootcampBenchmarkAed: 8800,
  annualEffectiveMonthlyUsd: 24.92,
  annualEffectiveMonthlyAed: 91.58,
  perCourseAnnualUsd: 21.36,
  perCourseAnnualAed: 78.5,
  savingsVsStandalonePct: 76,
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
    title: '100-Point Mentor Rubric (>= 80/100 to Graduate)',
    detail:
      'Instead of passive completion ticks, Module 12 scores architecture modularity, edge-case guards, and production deliverables.',
  },
  {
    id: 'browser-assertions',
    title: '168 Automated Sandbox Verification Checks',
    detail:
      'Every milestone runs live browser assertions before advancing, ensuring hiring teams inspect real shipped code—not watched lectures.',
  },
  {
    id: 'cryptographic-registry',
    title: 'Server-Verified Credential & Employer Lookup ID',
    detail:
      'Graduates mint a cryptographically tracked verification dossier with full rubric transcripts hiring managers can audit in seconds.',
  },
];

/**
 * The Because Effect: Concrete "because..." rationale paired directly with
 * pricing toggles, trial buttons, and paywall gates.
 */
export const BECAUSE_RATIONALES = {
  heroFreeStart:
    'Start in 30 seconds with $0 required—because testing a live browser sandbox proves more than a sales pitch.',
  annualInterval:
    'Recommended because learners average 3.5 months to ship 3 verified course capstones—annual saves 49% over monthly.',
  freeTrialCta:
    '$0 charged today because you should build through Lessons 04–12 inside your browser before paying anything.',
  paywallLessonsGate:
    'Lessons 04–12 require Apex Plus because multi-milestone sandboxes, pre-flight rubric audits, and bonus kits unlock across all 14 courses.',
  paywallCertificateGate:
    'Minting requires Apex Plus because server-signed verification IDs, PDF rubric transcripts, and permanent employer lookup hosting run continuously.',
  guaranteeNote:
    'Protected by our 30-day guarantee because structured milestones and rubric pre-flight remove blank-page failure.',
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

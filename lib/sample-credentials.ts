import type { CertificateRecord } from '@/lib/storage';

export const SAMPLE_COURSE_CERT: CertificateRecord = {
  courseId: 'python-programming-mastery',
  courseTitle: 'Python Programming Mastery',
  track: 'Engineering, AI & Automation',
  verificationCode: 'APEX-2026-PYTH-4892',
  learnerName: '',
  capstoneTitle: 'Production Expense Tracker CLI & Automated Test Suite',
  capstoneSummary:
    'Built a modular financial ledger CLI with schema validation, CSV reporting, and full pytest edge-case coverage.',
  artifactUrl: '',
  rubricScore: 96,
  rubricBreakdown: [
    {
      criterion: 'Modular CLI Architecture & Type Safety',
      earned: 34,
      max: 35,
      passed: true,
    },
    {
      criterion: 'Automated Edge-Case & Unit Test Suite',
      earned: 33,
      max: 35,
      passed: true,
    },
    {
      criterion: 'Data Validation & Error Boundary Handling',
      earned: 29,
      max: 30,
      passed: true,
    },
  ],
  skillsVerified: ['Python 3', 'Automated Testing', 'CLI Architecture', 'Data Validation'],
  instructorName: 'Apex Academic Board',
  instructorRole: 'Curriculum Review Council',
  instructorOrg: 'Apex Academy',
  issuedAt: '2026-11-30T00:00:00.000Z',
};

export const SAMPLE_DIPLOMA_CERT: CertificateRecord = {
  courseId: 'diploma-Engineering, AI & Automation',
  courseTitle: 'Engineering, AI & Automation Specialization',
  track: 'Engineering, AI & Automation',
  verificationCode: 'APEX-DIPLOMA-ENGIN',
  learnerName: '',
  capstoneTitle: 'Full-Stack AI Systems, ML Pipelines & AppSec Portfolio',
  capstoneSummary:
    'Completed all 6 capstone courses across the Engineering, AI & Automation track with an average rubric score of 95/100.',
  artifactUrl: '',
  rubricScore: 95,
  rubricBreakdown: [],
  skillsVerified: ['Python', 'Prompt Systems', 'Machine Learning', 'Full-Stack TS'],
  instructorName: 'Apex Academic Board',
  instructorRole: 'Curriculum Review Council',
  instructorOrg: 'Apex Academy',
  issuedAt: '2026-11-30T00:00:00.000Z',
};

export const SAMPLE_DEMO_CREDENTIALS: ReadonlyArray<{
  record: CertificateRecord;
  isDiploma: boolean;
}> = [
  { record: SAMPLE_COURSE_CERT, isDiploma: false },
  { record: SAMPLE_DIPLOMA_CERT, isDiploma: true },
];

export function getSampleCertificateByCode(
  code: string
): { record: CertificateRecord; isDiploma: boolean } | null {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  return (
    SAMPLE_DEMO_CREDENTIALS.find(
      (entry) => entry.record.verificationCode.toUpperCase() === normalized
    ) ?? null
  );
}

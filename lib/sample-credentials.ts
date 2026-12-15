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
      criterion: 'Input Sanitization & Dictionary Aggregation',
      earned: 34,
      max: 35,
      passed: true,
    },
    {
      criterion: 'Zero-Division Guards & Strict TTL Boundaries',
      earned: 33,
      max: 35,
      passed: true,
    },
    {
      criterion: 'Sequence Deduplication & Bounded Retry Backoff',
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
  courseTitle: 'Engineering, AI & Automation Pathway Diploma',
  track: 'Engineering, AI & Automation',
  verificationCode: 'APEX-DIPLOMA-ENGIN',
  learnerName: '',
  capstoneTitle: 'Python, Prompt Engineering, ML, Full-Stack TypeScript & AI Strategy Portfolio',
  capstoneSummary:
    'Sample diploma: completed all 5 project-based courses in the Engineering, AI & Automation pathway.',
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

import type { CertificateRecord } from '@/lib/storage';

export const SAMPLE_COURSE_CERT: CertificateRecord = {
  courseId: 'python-programming-mastery',
  courseTitle: 'Python Programming Mastery',
  track: 'Engineering, AI & Automation',
  verificationCode: 'APEX-2026-PYTH-4892',
  learnerName: '',
  capstoneTitle: 'SAMPLE — Expense & CLI Operations System',
  capstoneSummary:
    'SAMPLE graded submission (not a real student): The sample module prints the Alex Wallet (USD) banner, then processes a sample batch: expenses " Cloud " 42.50, "cloud" 17.50, "Food" 23.25, and a −10.00 refund entry. summarize_expenses correctly merges the cloud entrie',
  artifactUrl: '',
  rubricScore: 88,
  rubricBreakdown: [
    {
        'criterion': 'Input sanitization & dictionary aggregation',
        'earned': 18,
        'max': 20,
        'passed': true
    },
    {
        'criterion': 'Validation, rounding & money handling',
        'earned': 13,
        'max': 15,
        'passed': true
    },
    {
        'criterion': 'Log analysis & zero-division safety',
        'earned': 14,
        'max': 15,
        'passed': true
    },
    {
        'criterion': 'TTL cache & deduplication/retry reliability',
        'earned': 17,
        'max': 20,
        'passed': true
    },
    {
        'criterion': 'Integration & demo run',
        'earned': 9,
        'max': 10,
        'passed': true
    },
    {
        'criterion': 'Edge-case evidence & reconciliation',
        'earned': 8,
        'max': 10,
        'passed': true
    },
    {
        'criterion': 'Architecture brief communication',
        'earned': 9,
        'max': 10,
        'passed': true
    }
],
  skillsVerified: ['Python 3', 'Automated Testing', 'CLI Architecture', 'Data Validation'],
  instructorName: 'Apex Academy',
  instructorRole: 'Apex Academy',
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
  instructorName: 'Apex Academy',
  instructorRole: 'Apex Academy',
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

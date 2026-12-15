export type LearnerRankId =
  | 'novice'
  | 'apprentice'
  | 'specialist'
  | 'architect'
  | 'fellow';

export interface LearnerRankTier {
  id: LearnerRankId;
  tierNumber: number;
  name: string;
  minCertificates: number;
  summary: string;
  milestoneNote: string;
}

export interface LearnerRankSummary {
  certificateCount: number;
  totalCourses: number;
  currentTier: LearnerRankTier;
  nextTier: LearnerRankTier | null;
  certificatesToNext: number;
  progressRatio: number;
}

export const LEARNER_RANK_TIERS: LearnerRankTier[] = [
  {
    id: 'novice',
    tierNumber: 1,
    name: 'Novice',
    minCertificates: 0,
    summary: 'Exploring interactive labs and building core technical fluency.',
    milestoneNote: 'Earn 1 verified certificate to reach Apprentice.',
  },
  {
    id: 'apprentice',
    tierNumber: 2,
    name: 'Apprentice',
    minCertificates: 1,
    summary: 'Finished verified final project work with an employer-ready credential.',
    milestoneNote: 'Earn 3 total certificates to unlock Specialist.',
  },
  {
    id: 'specialist',
    tierNumber: 3,
    name: 'Specialist',
    minCertificates: 3,
    summary: 'Applying production patterns across multiple engineering and data pathways.',
    milestoneNote: 'Earn 6 total certificates to reach Architect.',
  },
  {
    id: 'architect',
    tierNumber: 4,
    name: 'Architect',
    minCertificates: 6,
    summary: 'Designing end-to-end systems, automated workflows, and evaluated pipelines.',
    milestoneNote: 'Earn 10 total certificates to achieve Fellow.',
  },
  {
    id: 'fellow',
    tierNumber: 5,
    name: 'Fellow',
    minCertificates: 10,
    summary: 'Mastery-tier builder credentialed across Apex Academy flagship disciplines.',
    milestoneNote: 'Top academy rank achieved. Continue collecting pathway credentials.',
  },
];

export function getLearnerRankSummary(
  certificateCount: number,
  totalCourses: number
): LearnerRankSummary {
  const safeCount = Number.isFinite(certificateCount)
    ? Math.max(0, Math.floor(certificateCount))
    : 0;
  const safeTotal = Number.isFinite(totalCourses)
    ? Math.max(1, Math.floor(totalCourses))
    : 14;

  let currentIndex = 0;
  for (let i = 0; i < LEARNER_RANK_TIERS.length; i += 1) {
    if (safeCount >= LEARNER_RANK_TIERS[i].minCertificates) {
      currentIndex = i;
    }
  }

  const currentTier = LEARNER_RANK_TIERS[currentIndex];
  const nextTier =
    currentIndex < LEARNER_RANK_TIERS.length - 1
      ? LEARNER_RANK_TIERS[currentIndex + 1]
      : null;

  const certificatesToNext = nextTier
    ? Math.max(0, nextTier.minCertificates - safeCount)
    : 0;

  const progressRatio = nextTier
    ? Math.min(1, Math.max(0, safeCount / nextTier.minCertificates))
    : 1;

  return {
    certificateCount: safeCount,
    totalCourses: safeTotal,
    currentTier,
    nextTier,
    certificatesToNext,
    progressRatio,
  };
}

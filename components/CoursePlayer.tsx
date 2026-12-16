'use client';

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Code2,
  Copy,
  Database,
  Download,
  FileCode2,
  Flame,
  FlaskConical,
  HelpCircle,
  Keyboard,
  Lightbulb,
  Lock,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  PlayCircle,
  Puzzle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  StickyNote,
  Target,
  Terminal,
  ThumbsUp,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import type { Course, CourseModule, DeliverableField } from '@/lib/curriculum-types';
import { evaluateRubricPass, getCapstoneRubric } from '@/lib/capstone-rubrics';
import {
  evaluateSqlCapstone,
  parseSqlQueryPack,
  serializeSqlQueryPack,
  SQL_CAPSTONE_COURSE_ID,
  SQL_CAPSTONE_QUESTIONS,
  SQL_CAPSTONE_SCHEMA_SQL,
  type SqlCapstoneCheck,
  type SqlQueryPack,
} from '@/lib/sql-capstone';
import { trackEvent } from '@/lib/analytics';
import { LessonDiagram } from './LessonDiagram';
import {
  ActivePracticeCard,
  renderInlineFormattedText,
  TheoryCard,
} from './LessonChallengeCards';
import {
  AWSMD_EASE,
  AttentionPulse,
  LaborIllusionStepper,
  RollingNumber,
  SPRING_CRITICALLY_DAMPED,
  SPRING_EXAGGERATION,
  SPRING_MOMENTUM,
  SPRING_SNAPPY,
  ScrollReveal,
  useDialogFocus,
  useSafeReducedMotion,
  type LaborStep,
} from './FluidPrimitives';
import {
  COURSE_SKILLS_VERIFIED,
  getModuleStudyPack,
  type QaEntry,
} from '@/lib/module-study-data';
import {
  runJsSandbox,
  runPromptSandbox,
  runPythonSandbox,
  runSqlSandbox,
  type PromptExecutionOutput,
  type SandboxTestResult,
  type SqlExecutionOutput,
} from '@/lib/sandbox-engines';
import {
  FREE_SIGNED_IN_LESSON_COUNT,
  canMintCourseCertificate,
  hasCourseFullAccess,
  type EntitlementGrant,
} from '@/lib/pricing';
import {
  buildCapstoneReadmeMarkdown,
  buildPreflightChecklistMarkdown,
  downloadMarkdownFile,
} from '@/lib/included-templates';
import { PaywallUpgradeModal } from './PaywallUpgradeModal';
import { WorkspaceOnboardingModal } from './WorkspaceOnboardingModal';
import type {
  CertificateRecord,
  EnrollmentRecord,
  ModuleNote,
  ModuleProgressRecord,
  StudyStreak,
} from '@/lib/storage';

interface CoursePlayerProps {
  course: Course;
  enrollment: EnrollmentRecord;
  certificate?: CertificateRecord;
  learnerName: string;
  studyStreak: StudyStreak;
  qaPosts: Record<string, QaEntry[]>;
  previewMode?: boolean;
  /** Lesson to open first (0-based); defaults to saved progress. */
  initialLessonIndex?: number;
  entitlementGrants?: EntitlementGrant[];
  userId?: string | null;
  onSignUpToSave?: () => void;
  onExit: () => void;
  onUpdateModuleProgress: (
    courseId: string,
    moduleId: string,
    nextRecord: ModuleProgressRecord,
    nextModuleIndex?: number
  ) => void;
  onRecordStudyActivity: () => void;
  onAddQaPost: (moduleId: string, questionText: string) => void;
  onUpvoteQaPost: (moduleId: string, post: QaEntry) => void;
  onIssueCertificate: (certificate: CertificateRecord) => void;
  onViewCertificate: () => void;
  onEntitlementGranted?: (grant: EntitlementGrant) => void;
}

interface AchievementEvent {
  id: number;
  kind: 'lesson' | 'quiz' | 'capstone' | 'code';
  milestoneNumber: string;
  milestoneTitle: string;
  stage: string;
  isCapstone: boolean;
  rubricScore?: number;
  nextIndex?: number;
  subtitle?: string;
}

const BRAND_CONFETTI_COLORS = ['#F2A900', '#FFE264', '#FFFFFF', '#307FE2'];

const ONBOARDING_STORAGE_KEY = 'apex_workspace_onboarding_v1';
const ONBOARDING_CHANGE_EVENT = 'apex-workspace-onboarding-change';

function subscribeOnboardingSeen(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => onStoreChange();
  window.addEventListener('storage', handler);
  window.addEventListener(ONBOARDING_CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(ONBOARDING_CHANGE_EVENT, handler);
  };
}

function getOnboardingSeenSnapshot(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function getOnboardingSeenServerSnapshot(): boolean {
  return true;
}

function markOnboardingSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, '1');
    window.dispatchEvent(new Event(ONBOARDING_CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function isDeliverableFieldValid(field: DeliverableField, rawValue: string): boolean {
  const val = rawValue.trim();
  if (!val) return false;
  const rule = field.validationRule;

  if (field.type === 'number') {
    const num = Number(val);
    if (Number.isNaN(num)) return false;
    if (rule.minNumber !== undefined && num < rule.minNumber) return false;
    if (rule.maxNumber !== undefined && num > rule.maxNumber) return false;
    return true;
  }
  if (field.type === 'select') {
    return rule.exactOption ? val === rule.exactOption : Boolean(val);
  }
  if (rule.minLength && val.length < rule.minLength) return false;
  if (
    rule.mustContain &&
    !rule.mustContain.every((kw) => val.toLowerCase().includes(kw.toLowerCase()))
  ) {
    return false;
  }
  return true;
}

function getRuntimeLabel(mod: CourseModule): string {
  if (mod.mode === 'deliverable') return 'Structured Architecture Lab';
  if (mod.mode === 'rubric') return 'Final project & published rubric';
  if (mod.runtime === 'python') return 'In-Browser Python 3 IDE';
  if (mod.runtime === 'sql') return 'Relational SQL Workbench';
  if (mod.runtime === 'prompt') return 'Prompt Engineering Studio';
  return 'Interactive Code Practice workspace';
}

function getDefaultFilename(mod: CourseModule): string {
  if (mod.workspaceFiles && mod.workspaceFiles.length > 0) {
    return mod.workspaceFiles[0].filename;
  }
  if (mod.runtime === 'python') return 'main.py';
  if (mod.runtime === 'sql') return 'query.sql';
  if (mod.runtime === 'prompt') return 'prompt.md';
  return 'index.js';
}

interface ModuleWorkspaceProps {
  course: Course;
  activeIndex: number;
  activeModule: CourseModule;
  savedModule?: ModuleProgressRecord;
  certificate?: CertificateRecord;
  learnerName: string;
  moduleQaPosts: QaEntry[];
  nextUnlocked: boolean;
  nextPaywallLocked: boolean;
  canMintCert: boolean;
  completedCount: number;
  progressPct: number;
  previewMode?: boolean;
  onSignUpToSave?: () => void;
  onOpenPaywall: (reason: 'lessons' | 'certificate', lockedLessonNumber?: string) => void;
  onPrevious: () => void;
  onNext: () => void;
  onUpdateModuleProgress: CoursePlayerProps['onUpdateModuleProgress'];
  onRecordStudyActivity: () => void;
  onAddQaPost: (moduleId: string, questionText: string) => void;
  onUpvoteQaPost: (moduleId: string, post: QaEntry) => void;
  onIssueCertificate: CoursePlayerProps['onIssueCertificate'];
  onViewCertificate: CoursePlayerProps['onViewCertificate'];
  onMilestoneAchieved: (event: Omit<AchievementEvent, 'id'>) => void;
}

function ModuleWorkspace({
  course,
  activeIndex,
  activeModule,
  savedModule,
  certificate,
  learnerName,
  moduleQaPosts,
  nextUnlocked,
  nextPaywallLocked,
  canMintCert,
  completedCount,
  progressPct,
  previewMode = false,
  onSignUpToSave,
  onOpenPaywall,
  onPrevious,
  onNext,
  onUpdateModuleProgress,
  onRecordStudyActivity,
  onAddQaPost,
  onUpvoteQaPost,
  onIssueCertificate,
  onViewCertificate,
  onMilestoneAchieved,
}: ModuleWorkspaceProps) {
  const shouldReduceMotion = useSafeReducedMotion();
  const studyPack = useMemo(
    () => getModuleStudyPack(course.title, activeModule),
    [course.title, activeModule]
  );

  // Left Study Tabs
  const [studyTab, setStudyTab] = useState<'handbook' | 'quiz' | 'notes' | 'qa'>(
    'handbook'
  );
  const [loadedExampleBanner, setLoadedExampleBanner] = useState(false);

  // Knowledge Check State (one or more questions; all must be correct)
  const [selectedQuizOptions, setSelectedQuizOptions] = useState<Array<number | null>>(
    studyPack.knowledgeChecks.map((check) =>
      savedModule?.quizPassed ? check.correctIndex : null
    )
  );
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(
    Boolean(savedModule?.quizPassed)
  );

  // Notes State
  const [noteInput, setNoteInput] = useState('');
  const notes = savedModule?.notes ?? [];

  // Q&A State
  const [qaInput, setQaInput] = useState('');
  const combinedQa = useMemo(() => {
    // Sample questions are illustrative only: they are never merged with
    // stored posts, so old saved upvotes cannot resurrect a fake like count.
    const starterIds = new Set(studyPack.initialQa.map((q) => q.id));
    const userAdded = (moduleQaPosts ?? []).filter(
      (q) => !starterIds.has(q.id) && !q.sample
    );
    return [...userAdded, ...studyPack.initialQa];
  }, [moduleQaPosts, studyPack.initialQa]);
  const ownQaCount = combinedQa.filter((q) => !q.sample).length;

  // Progressive Hints & Reference Solution State
  const [revealedHints, setRevealedHints] = useState<number>(
    savedModule?.revealedHintCount ?? 0
  );
  const [workspaceView, setWorkspaceView] = useState<'work' | 'solution'>('work');

  // Replit Multi-File Explorer Tabs
  const primaryFilename = useMemo(() => getDefaultFilename(activeModule), [activeModule]);
  const inspectableFiles = useMemo(() => {
    const base = activeModule.workspaceFiles ?? [
      {
        filename: primaryFilename,
        language: 'javascript' as const,
        readOnly: false,
        content: '',
      },
    ];
    if (
      activeModule.runtime === 'sql' &&
      activeModule.sqlTables &&
      !base.some((f) => f.filename === 'seed_tables.json')
    ) {
      return [
        ...base,
        {
          filename: 'seed_tables.json',
          language: 'json' as const,
          readOnly: true,
          content: JSON.stringify(activeModule.sqlTables, null, 2),
        },
      ];
    }
    return base;
  }, [activeModule, primaryFilename]);

  const [selectedFileTab, setSelectedFileTab] = useState<string>(primaryFilename);

  // Practice workspace State
  const [codeDraft, setCodeDraft] = useState<string>(
    savedModule?.codeDraft ?? activeModule.starterCode ?? ''
  );
  const [isRunningSandbox, setIsRunningSandbox] = useState(false);
  const [verifyStage, setVerifyStage] = useState<number | null>(null);
  const [sandboxLogs, setSandboxLogs] = useState<string[]>([]);
  const [sandboxResults, setSandboxResults] = useState<SandboxTestResult[] | null>(null);
  const [sandboxError, setSandboxError] = useState<string | null>(null);
  const [sandboxDurationMs, setSandboxDurationMs] = useState<number | null>(null);
  const [sqlPreview, setSqlPreview] = useState<Pick<SqlExecutionOutput, 'columns' | 'rows'> | null>(
    null
  );
  const [promptPreview, setPromptPreview] = useState<
    Pick<PromptExecutionOutput, 'renderedPrompts' | 'estimatedTokens'> | null
  >(null);

  // Isolated Live Scratchpad & Keyboard Shortcuts Modal State
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [scratchpadCode, setScratchpadCode] = useState<string>(
    savedModule?.scratchpadCode ?? ''
  );
  const [isRunningScratchpad, setIsRunningScratchpad] = useState(false);
  const [scratchpadLogs, setScratchpadLogs] = useState<string[]>([]);
  const [scratchpadError, setScratchpadError] = useState<string | null>(null);
  const [scratchpadDurationMs, setScratchpadDurationMs] = useState<number | null>(null);
  const [scratchpadSqlPreview, setScratchpadSqlPreview] = useState<
    Pick<SqlExecutionOutput, 'columns' | 'rows'> | null
  >(null);
  const [scratchpadPromptPreview, setScratchpadPromptPreview] = useState<
    Pick<PromptExecutionOutput, 'renderedPrompts' | 'estimatedTokens'> | null
  >(null);
  const [scratchCopied, setScratchCopied] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const shortcutsDialogRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(shortcutsDialogRef, shortcutsModalOpen);

  // Finished work Form State
  const [deliverableValues, setDeliverableValues] = useState<Record<string, string>>(
    savedModule?.deliverableValues ?? {}
  );
  const [deliverableErrors, setDeliverableErrors] = useState<Record<string, string>>({});
  const [deliverableNotice, setDeliverableNotice] = useState<string | null>(null);

  // Scoring checklist Portfolio State
  const [capstoneTitle, setCapstoneTitle] = useState<string>(
    savedModule?.rubricSubmission?.capstoneTitle ?? course.capstoneTitle
  );
  const [capstoneSummary, setCapstoneSummary] = useState<string>(
    savedModule?.rubricSubmission?.capstoneSummary ?? ''
  );
  const [artifactUrl, setArtifactUrl] = useState<string>(
    savedModule?.rubricSubmission?.artifactUrl ?? ''
  );
  const [artefactText, setArtefactText] = useState<string>(
    savedModule?.rubricSubmission?.artefactText ?? ''
  );
  const capstoneRubric = getCapstoneRubric(course.id);
  // SQL capstone is execution-marked (SQL-01): scores derive from running
  // Q1–Q4 against the seeded tables, never from learner-entered scores.
  const isSqlCapstone = course.id === SQL_CAPSTONE_COURSE_ID;
  const [sqlQueries, setSqlQueries] = useState<SqlQueryPack>(() =>
    parseSqlQueryPack(savedModule?.rubricSubmission?.artefactText ?? '')
  );
  const [selfScores, setSelfScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      (savedModule?.rubricSubmission?.breakdown ?? []).map((b) => [b.criterion, b.earned])
    )
  );
  const [rubricError, setRubricError] = useState<string | null>(null);
  const [rubricFeedback, setRubricFeedback] = useState<{
    score: number;
    passed: boolean;
    breakdown: Array<{ criterion: string; earned: number; max: number; passed: boolean }>;
    checks?: SqlCapstoneCheck[];
  } | null>(
    savedModule?.rubricSubmission
      ? {
          score: savedModule.rubricSubmission.score,
          passed: capstoneRubric ? evaluateRubricPass(capstoneRubric, savedModule.rubricSubmission.breakdown).passed : savedModule.rubricSubmission.score >= 80,
          breakdown: savedModule.rubricSubmission.breakdown,
        }
      : null
  );
  const [checklistCopied, setChecklistCopied] = useState(false);

  const handleCopyPreflightChecklist = async () => {
    const md = buildPreflightChecklistMarkdown({
      courseTitle: course.title,
      capstoneTitle: capstoneTitle.trim() || course.capstoneTitle,
      rubricCriteria: activeModule.rubricCriteria,
    });
    try {
      await navigator.clipboard.writeText(md);
      setChecklistCopied(true);
      window.setTimeout(() => setChecklistCopied(false), 2000);
    } catch {
      downloadMarkdownFile(`${course.slug}-preflight-scoring-checklist.md`, md);
    }
  };

  const handleDownloadCapstoneReadme = () => {
    const md = buildCapstoneReadmeMarkdown({
      courseTitle: course.title,
      track: course.track,
      capstoneTitle: capstoneTitle.trim() || course.capstoneTitle,
      capstoneSummary: capstoneSummary.trim(),
      deliverables: course.capstoneDeliverables,
      outcomes: course.outcomes,
      rubricCriteria: activeModule.rubricCriteria,
      artifactUrl: artifactUrl.trim(),
      rubricScore: rubricFeedback?.score ?? certificate?.rubricScore,
      verificationCode: certificate?.verificationCode,
    });
    downloadMarkdownFile(`${course.slug}-final-project-readme.md`, md);
  };

  const activeInspectFile = inspectableFiles.find((f) => f.filename === selectedFileTab);
  const handbook = activeModule.handbook;
  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const practiceSectionRef = useRef<HTMLElement | null>(null);
  const [lockedNavHint, setLockedNavHint] = useState<string | null>(null);
  const [sandboxSuccessKey, setSandboxSuccessKey] = useState(0);
  const [quizCelebrateKey, setQuizCelebrateKey] = useState(0);

  const editorAllPassed = Boolean(
    sandboxResults && sandboxResults.length > 0 && sandboxResults.every((r) => r.passed)
  );

  const handleJumpToPractice = () => {
    setWorkspaceView('work');
    setSelectedFileTab(primaryFilename);
    window.requestAnimationFrame(() => {
      if (activeModule.mode === 'sandbox' && editorRef.current) {
        practiceSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => {
          editorRef.current?.focus({ preventScroll: true });
        }, 280);
      } else {
        practiceSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const handleFocusEditor = () => {
    handleJumpToPractice();
  };

  const handleLoadExampleIntoWorkspace = () => {
    if (!handbook) return;
    setCodeDraft(handbook.liveExample.code);
    setSelectedFileTab(primaryFilename);
    setWorkspaceView('work');
    setSandboxResults(null);
    setSandboxLogs([]);
    setSandboxError(null);
    setSqlPreview(null);
    setPromptPreview(null);
    setLoadedExampleBanner(true);
    window.setTimeout(() => setLoadedExampleBanner(false), 2600);
    handleJumpToPractice();
  };

  const handleDownloadCheatSheet = () => {
    if (typeof document === 'undefined') return;
    const blob = new Blob([studyPack.cheatSheetMarkdown], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeModule.id}-architectural-cheatsheet.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRevealHint = () => {
    const nextCount = Math.min(studyPack.hints.length, revealedHints + 1);
    setRevealedHints(nextCount);
    onUpdateModuleProgress(course.id, activeModule.id, {
      completed: Boolean(savedModule?.completed),
      completedAt: savedModule?.completedAt ?? null,
      codeDraft,
      scratchpadCode,
      deliverableValues,
      quizPassed: savedModule?.quizPassed,
      revealedHintCount: nextCount,
      notes,
      rubricSubmission: savedModule?.rubricSubmission,
    });
  };

  const handleCheckQuiz = () => {
    if (selectedQuizOptions.some((opt) => opt === null)) return;
    setQuizSubmitted(true);
    const isCorrect = studyPack.knowledgeChecks.every(
      (check, idx) => selectedQuizOptions[idx] === check.correctIndex
    );
    if (isCorrect) {
      setQuizCelebrateKey((k) => k + 1);
      const workAlreadyVerified = Boolean(savedModule?.completed);
      const isLastModule = activeIndex === course.modules.length - 1;
      const unlocksNext = workAlreadyVerified && !isLastModule;

      onRecordStudyActivity();
      onUpdateModuleProgress(
        course.id,
        activeModule.id,
        {
          completed: workAlreadyVerified,
          completedAt: savedModule?.completedAt ?? null,
          codeDraft,
          scratchpadCode,
          deliverableValues,
          quizPassed: true,
          revealedHintCount: revealedHints,
          notes,
          rubricSubmission: savedModule?.rubricSubmission,
        },
        workAlreadyVerified
          ? Math.min(activeIndex + 1, course.modules.length - 1)
          : activeIndex
      );

      onMilestoneAchieved({
        kind: workAlreadyVerified
          ? isLastModule
            ? 'capstone'
            : 'lesson'
          : 'quiz',
        milestoneNumber: activeModule.number,
        milestoneTitle: activeModule.title,
        stage: activeModule.scaffoldingStage,
        isCapstone: workAlreadyVerified && isLastModule,
        nextIndex: unlocksNext ? activeIndex + 1 : undefined,
        subtitle: workAlreadyVerified
          ? isLastModule
            ? 'All course requirements and knowledge checks complete!'
            : 'Both coding challenge and concept check passed!'
          : 'Concept mastered! Finish the workspace task to complete this lesson.',
      });
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    const newNote: ModuleNote = {
      id: `note-${Date.now()}`,
      timestampLabel: `Lesson ${activeModule.number} · ${activeModule.scaffoldingStage}`,
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    const nextNotes = [newNote, ...notes];
    setNoteInput('');
    onRecordStudyActivity();
    onUpdateModuleProgress(course.id, activeModule.id, {
      completed: Boolean(savedModule?.completed),
      completedAt: savedModule?.completedAt ?? null,
      codeDraft,
      scratchpadCode,
      deliverableValues,
      quizPassed: savedModule?.quizPassed,
      revealedHintCount: revealedHints,
      notes: nextNotes,
      rubricSubmission: savedModule?.rubricSubmission,
    });
  };

  const handleDeleteNote = (noteId: string) => {
    const nextNotes = notes.filter((n) => n.id !== noteId);
    onUpdateModuleProgress(course.id, activeModule.id, {
      completed: Boolean(savedModule?.completed),
      completedAt: savedModule?.completedAt ?? null,
      codeDraft,
      scratchpadCode,
      deliverableValues,
      quizPassed: savedModule?.quizPassed,
      revealedHintCount: revealedHints,
      notes: nextNotes,
      rubricSubmission: savedModule?.rubricSubmission,
    });
  };

  const handleSubmitQa = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = qaInput.trim();
    if (!trimmed) return;
    onAddQaPost(activeModule.id, trimmed);
    setQaInput('');
    onRecordStudyActivity();
  };

  // Multi-Runtime Replit-Standard Execution (Python | SQL | Prompt | JS)
  const handleRunSandbox = async () => {
    const tests = activeModule.sandboxTests ?? [];
    if (tests.length === 0) return;

    setIsRunningSandbox(true);
    setVerifyStage(0);
    setSandboxError(null);
    setSandboxDurationMs(null);
    setSqlPreview(null);
    setPromptPreview(null);

    const stepWait = (ms: number) =>
      new Promise<void>((resolve) => window.setTimeout(resolve, ms));

    const stagePromise = shouldReduceMotion
      ? Promise.resolve()
      : (async () => {
          await stepWait(110);
          setVerifyStage(1);
          await stepWait(120);
          setVerifyStage(2);
          await stepWait(90);
        })();

    let results: SandboxTestResult[] = [];
    let logs: string[] = [];
    let errMsg: string | null = null;
    let totalDurationMs = 1;

    const executePromise = (async () => {
      if (activeModule.runtime === 'python') {
        const pyOut = await runPythonSandbox(codeDraft, tests);
        results = pyOut.results;
        logs = pyOut.logs;
        errMsg = pyOut.error ?? null;
        totalDurationMs = pyOut.durationMs ?? 1;
      } else if (activeModule.runtime === 'sql') {
        const sqlOut = runSqlSandbox(activeModule.sqlTables ?? {}, codeDraft, tests);
        results = sqlOut.results;
        logs = sqlOut.logs;
        errMsg = sqlOut.error ?? null;
        totalDurationMs = sqlOut.durationMs ?? 1;
        if (!sqlOut.error) {
          setSqlPreview({ columns: sqlOut.columns, rows: sqlOut.rows });
        }
      } else if (activeModule.runtime === 'prompt') {
        const promptOut = runPromptSandbox(
          codeDraft,
          activeModule.promptFixtures ?? [],
          tests
        );
        results = promptOut.results;
        logs = promptOut.logs;
        errMsg = promptOut.error ?? null;
        totalDurationMs = promptOut.durationMs ?? 1;
        setPromptPreview({
          renderedPrompts: promptOut.renderedPrompts,
          estimatedTokens: promptOut.estimatedTokens,
        });
      } else {
        const jsOut = runJsSandbox(codeDraft, tests);
        results = jsOut.results;
        logs = jsOut.logs;
        errMsg = jsOut.error ?? null;
        totalDurationMs = jsOut.durationMs;
      }
    })();

    await Promise.all([executePromise, stagePromise]);

    setVerifyStage(null);
    setIsRunningSandbox(false);
    setSandboxLogs(logs);
    setSandboxResults(results);
    setSandboxError(errMsg);
    setSandboxDurationMs(totalDurationMs);

    const allPassed = results.every((r) => r.passed);
    onRecordStudyActivity();

    const quizAlreadyPassed = Boolean(savedModule?.quizPassed);
    const unlocksNext =
      allPassed && (quizAlreadyPassed || activeIndex === course.modules.length - 1);

    onUpdateModuleProgress(
      course.id,
      activeModule.id,
      {
        completed: allPassed || Boolean(savedModule?.completed),
        completedAt: allPassed
          ? new Date().toISOString()
          : savedModule?.completedAt ?? null,
        codeDraft,
        scratchpadCode,
        quizPassed: savedModule?.quizPassed,
        revealedHintCount: revealedHints,
        notes,
      },
      unlocksNext ? Math.min(activeIndex + 1, course.modules.length - 1) : activeIndex
    );

    if (allPassed) {
      setSandboxSuccessKey((k) => k + 1);
      const isLastModule = activeIndex === course.modules.length - 1;
      if (unlocksNext) {
        onMilestoneAchieved({
          kind: isLastModule ? 'capstone' : 'lesson',
          milestoneNumber: activeModule.number,
          milestoneTitle: activeModule.title,
          stage: activeModule.scaffoldingStage,
          isCapstone: isLastModule,
          nextIndex: !isLastModule ? activeIndex + 1 : undefined,
          subtitle: isLastModule
            ? 'Final lesson verified! Your mastery work is complete.'
            : 'Code passed all checks and next lesson is unlocked!',
        });
      } else {
        setStudyTab('quiz');
        onMilestoneAchieved({
          kind: 'code',
          milestoneNumber: activeModule.number,
          milestoneTitle: activeModule.title,
          stage: activeModule.scaffoldingStage,
          isCapstone: false,
          subtitle: 'All automated checks passed! Answer the 1-question quiz to unlock the next lesson.',
        });
      }
    }
  };

  // Isolated Live Scratchpad Runner (does not mutate codeDraft or module completion)
  const handleRunScratchpad = async () => {
    const source = scratchpadCode.trim();
    if (!source) {
      setScratchpadLogs([]);
      setScratchpadError('Enter a snippet in the Scratchpad first to execute.');
      setScratchpadDurationMs(null);
      setScratchpadSqlPreview(null);
      setScratchpadPromptPreview(null);
      return;
    }

    setIsRunningScratchpad(true);
    setScratchpadError(null);
    setScratchpadSqlPreview(null);
    setScratchpadPromptPreview(null);

    let logs: string[] = [];
    let errMsg: string | null = null;
    let totalDurationMs = 1;

    if (activeModule.runtime === 'python') {
      const pyOut = await runPythonSandbox(source, []);
      logs = pyOut.logs;
      errMsg = pyOut.error ?? null;
      totalDurationMs = pyOut.durationMs ?? 1;
    } else if (activeModule.runtime === 'sql') {
      const sqlOut = runSqlSandbox(activeModule.sqlTables ?? {}, source, []);
      logs = sqlOut.logs;
      errMsg = sqlOut.error ?? null;
      totalDurationMs = sqlOut.durationMs ?? 1;
      if (!sqlOut.error) {
        setScratchpadSqlPreview({ columns: sqlOut.columns, rows: sqlOut.rows });
      }
    } else if (activeModule.runtime === 'prompt') {
      const promptOut = runPromptSandbox(
        source,
        activeModule.promptFixtures ?? [],
        []
      );
      logs = promptOut.logs;
      errMsg = promptOut.error ?? null;
      totalDurationMs = promptOut.durationMs ?? 1;
      setScratchpadPromptPreview({
        renderedPrompts: promptOut.renderedPrompts,
        estimatedTokens: promptOut.estimatedTokens,
      });
    } else {
      const jsOut = runJsSandbox(source, []);
      logs = jsOut.logs;
      errMsg = jsOut.error ?? null;
      totalDurationMs = jsOut.durationMs;
    }

    setIsRunningScratchpad(false);
    setScratchpadLogs(logs);
    setScratchpadError(errMsg);
    setScratchpadDurationMs(totalDurationMs);

    onUpdateModuleProgress(course.id, activeModule.id, {
      completed: Boolean(savedModule?.completed),
      completedAt: savedModule?.completedAt ?? null,
      codeDraft: activeModule.mode === 'sandbox' ? codeDraft : savedModule?.codeDraft,
      scratchpadCode,
      deliverableValues:
        activeModule.mode === 'deliverable' ? deliverableValues : savedModule?.deliverableValues,
      quizPassed: savedModule?.quizPassed,
      revealedHintCount: revealedHints,
      notes,
      rubricSubmission: savedModule?.rubricSubmission,
    });
  };

  const handleResetStarter = () => {
    if (activeModule.mode !== 'sandbox') return;
    const starter = activeModule.starterCode ?? '';
    setCodeDraft(starter);
    setSandboxResults(null);
    setSandboxLogs([]);
    setSandboxError(null);
    setSandboxDurationMs(null);
    setSqlPreview(null);
    setPromptPreview(null);
    if (savedModule) {
      onUpdateModuleProgress(course.id, activeModule.id, {
        ...savedModule,
        codeDraft: starter,
        scratchpadCode,
      });
    }
  };

  // Validate Structured Finished work Lab
  const handleVerifyDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    const fields = activeModule.deliverableFields ?? [];
    const errors: Record<string, string> = {};

    for (const field of fields) {
      const val = (deliverableValues[field.id] ?? '').trim();
      const rule = field.validationRule;

      if (field.type === 'number') {
        const num = Number(val);
        if (!val || Number.isNaN(num)) {
          errors[field.id] = rule.errorMessage;
        } else if (
          (rule.minNumber !== undefined && num < rule.minNumber) ||
          (rule.maxNumber !== undefined && num > rule.maxNumber)
        ) {
          errors[field.id] = rule.errorMessage;
        }
      } else if (field.type === 'select') {
        if (rule.exactOption && val !== rule.exactOption) {
          errors[field.id] = rule.errorMessage;
        } else if (!val) {
          errors[field.id] = rule.errorMessage;
        }
      } else {
        if (rule.minLength && val.length < rule.minLength) {
          errors[field.id] = rule.errorMessage;
        } else if (
          rule.mustContain &&
          !rule.mustContain.every((kw) => val.toLowerCase().includes(kw.toLowerCase()))
        ) {
          errors[field.id] = rule.errorMessage;
        }
      }
    }

    setDeliverableErrors(errors);
    const passed = Object.keys(errors).length === 0;

    if (passed) {
      const quizAlreadyPassed = Boolean(savedModule?.quizPassed);
      const isLastModule = activeIndex === course.modules.length - 1;
      const unlocksNext = quizAlreadyPassed || isLastModule;
      onRecordStudyActivity();
      setDeliverableNotice(
        unlocksNext
          ? 'All checks for this lesson passed and saved.'
          : 'Checks passed! Answer the 1-question concept check to unlock the next lesson.'
      );
      onUpdateModuleProgress(
        course.id,
        activeModule.id,
        {
          completed: true,
          completedAt: new Date().toISOString(),
          deliverableValues,
          scratchpadCode,
          quizPassed: savedModule?.quizPassed,
          revealedHintCount: revealedHints,
          notes,
        },
        unlocksNext ? Math.min(activeIndex + 1, course.modules.length - 1) : activeIndex
      );
      if (unlocksNext) {
        onMilestoneAchieved({
          kind: isLastModule ? 'capstone' : 'lesson',
          milestoneNumber: activeModule.number,
          milestoneTitle: activeModule.title,
          stage: activeModule.scaffoldingStage,
          isCapstone: isLastModule,
          nextIndex: !isLastModule ? activeIndex + 1 : undefined,
          subtitle: 'Exercise passed — next lesson unlocked!',
        });
      } else {
        setStudyTab('quiz');
        onMilestoneAchieved({
          kind: 'code',
          milestoneNumber: activeModule.number,
          milestoneTitle: activeModule.title,
          stage: activeModule.scaffoldingStage,
          isCapstone: false,
          subtitle: 'Lab finished work passed! Answer the concept check to unlock the next lesson.',
        });
      }
    } else {
      setDeliverableNotice(null);
    }
  };

  // Evaluate Final project Scoring checklist
  const handleEvaluateRubric = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capstoneRubric) return;
    const wordCount = capstoneSummary.trim().split(/\s+/).filter(Boolean).length;
    // SQL: the artefact is the Q1–Q4 query pack; marking executes it.
    const submittedArtefact = isSqlCapstone
      ? serializeSqlQueryPack(sqlQueries)
      : artefactText.trim();
    if (isSqlCapstone) {
      const emptyQuery = SQL_CAPSTONE_QUESTIONS.find((q) => !sqlQueries[q.id].trim());
      if (emptyQuery) {
        setRubricError(`${emptyQuery.title} is empty — all four queries are required. A brief alone cannot pass.`);
        return;
      }
      if (wordCount < 300 || wordCount > 500) {
        setRubricError(`Your brief must be 300–500 words (currently ${wordCount}).`);
        return;
      }
    } else {
      const hasArtefact = artefactText.trim().length >= 200 || artifactUrl.trim().length > 0;
      if (!hasArtefact) {
        setRubricError('Submit your artefact pack: paste it below (200+ characters) or link the file/repository. A brief alone cannot pass.');
        return;
      }
      if (wordCount < 20) {
        setRubricError('Your cover brief needs at least 20 words.');
        return;
      }
    }
    setRubricError(null);
    // SQL scores derive from executing the queries + structured brief checks.
    // Other courses: structured self-check against the published rubric.
    const sqlEvaluation = isSqlCapstone
      ? evaluateSqlCapstone(sqlQueries, capstoneSummary.trim())
      : null;
    const breakdown =
      sqlEvaluation?.breakdown ??
      capstoneRubric.criteria.map((crit) => {
        const earned = Math.max(0, Math.min(crit.weight, Math.round(selfScores[crit.name] ?? 0)));
        return { criterion: crit.name, earned, max: crit.weight, passed: earned >= crit.weight / 2 };
      });
    const { total: totalScore, passed } = evaluateRubricPass(capstoneRubric, breakdown);

    setRubricFeedback({
      score: totalScore,
      passed,
      breakdown,
      checks: sqlEvaluation?.checks,
    });
    onRecordStudyActivity();

    onUpdateModuleProgress(
      course.id,
      activeModule.id,
      {
        completed: passed || Boolean(savedModule?.completed),
        completedAt: passed
          ? new Date().toISOString()
          : savedModule?.completedAt ?? null,
        scratchpadCode,
        quizPassed: savedModule?.quizPassed,
        revealedHintCount: revealedHints,
        notes,
        rubricSubmission: {
          capstoneTitle: capstoneTitle.trim() || course.capstoneTitle,
          capstoneSummary: capstoneSummary.trim(),
          artifactUrl: artifactUrl.trim(),
          artefactText: submittedArtefact,
          score: totalScore,
          breakdown,
        },
      },
      activeIndex
    );

    if (passed) {
      if (!previewMode && !canMintCert) {
        onOpenPaywall('certificate');
        onMilestoneAchieved({
          kind: 'capstone',
          milestoneNumber: activeModule.number,
          milestoneTitle: capstoneTitle.trim() || activeModule.title,
          stage: activeModule.scaffoldingStage,
          isCapstone: false,
          rubricScore: totalScore,
          subtitle:
            'Final project passed! A paid plan (Verified Certificate Pass or Apex Plus) issues your verified certificate.',
        });
        return;
      }

      const code =
        certificate?.verificationCode ??
        `APEX-2026-${course.id.slice(0, 4).toUpperCase()}-${String(
          1000 + ((totalScore * 37 + capstoneTitle.length * 101) % 9000)
        )}`;

      onIssueCertificate({
        courseId: course.id,
        courseTitle: course.title,
        track: course.track,
        verificationCode: code,
        learnerName,
        capstoneTitle: capstoneTitle.trim() || course.capstoneTitle,
        capstoneSummary: capstoneSummary.trim(),
        artifactUrl: artifactUrl.trim(),
        artefactText: submittedArtefact,
        rubricScore: totalScore,
        rubricBreakdown: breakdown,
        skillsVerified: COURSE_SKILLS_VERIFIED[course.id] ?? course.outcomes,
        instructorName: 'Apex Academy',
        instructorRole: 'Apex Academy',
        instructorOrg: 'Apex Academy',
        issuedAt: new Date().toISOString(),
      });

      onMilestoneAchieved({
        kind: 'capstone',
        milestoneNumber: activeModule.number,
        milestoneTitle: capstoneTitle.trim() || activeModule.title,
        stage: activeModule.scaffoldingStage,
        isCapstone: true,
        rubricScore: totalScore,
        subtitle: 'You passed! Your verified certificate is ready.',
      });
    }
  };

  // Keep latest handlers in refs for global developer keyboard shortcuts
  const runSandboxRef = useRef(handleRunSandbox);
  const revealHintRef = useRef(handleRevealHint);
  const resetStarterRef = useRef(handleResetStarter);
  const prevNavRef = useRef(onPrevious);
  const nextNavRef = useRef(onNext);

  useEffect(() => {
    runSandboxRef.current = handleRunSandbox;
    revealHintRef.current = handleRevealHint;
    resetStarterRef.current = handleResetStarter;
    prevNavRef.current = onPrevious;
    nextNavRef.current = onNext;
  });

  useEffect(() => {
    if (!lockedNavHint) return;
    const timer = window.setTimeout(() => setLockedNavHint(null), 2600);
    return () => window.clearTimeout(timer);
  }, [lockedNavHint]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;

      if (e.key === 'Escape' && shortcutsModalOpen) {
        e.preventDefault();
        setShortcutsModalOpen(false);
        return;
      }

      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName ?? '';
      const isEditable =
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        Boolean(target?.isContentEditable);

      // Ctrl+Enter / Cmd+Enter runs code in practice workspace mode from anywhere in workspace
      if (
        e.key === 'Enter' &&
        (e.ctrlKey || e.metaKey) &&
        activeModule.mode === 'sandbox' &&
        workspaceView === 'work' &&
        !isRunningSandbox
      ) {
        e.preventDefault();
        void runSandboxRef.current();
        return;
      }

      // Ctrl/Cmd + K opens Keyboard Shortcuts reference dialog
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShortcutsModalOpen((open) => !open);
        return;
      }

      // Ctrl/Cmd + Shift + R resets starter code in practice workspace mode
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'r' &&
        activeModule.mode === 'sandbox'
      ) {
        e.preventDefault();
        resetStarterRef.current();
        return;
      }

      // Alt + H reveals next progressive hint
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        revealHintRef.current();
        return;
      }

      // Alt + S toggles live Scratchpad drawer
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setScratchpadOpen((open) => !open);
        return;
      }

      // '?' opens Keyboard Shortcuts overlay when not typing inside an editor/input
      if (!isEditable && e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setShortcutsModalOpen((open) => !open);
        return;
      }

      // ArrowLeft / ArrowRight navigates lessons only from non-interactive
      // focus, so arrows still work on buttons, radios, sliders and dialogs.
      const inInteractive = Boolean(
        target?.closest(
          'button, a, [role="radio"], [role="region"], [role="dialog"], [role="slider"]'
        )
      );
      if (
        isEditable ||
        inInteractive ||
        shortcutsModalOpen ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.shiftKey
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        if (activeIndex > 0) {
          e.preventDefault();
          prevNavRef.current();
        }
      } else if (e.key === 'ArrowRight') {
        if (activeIndex < course.modules.length - 1) {
          e.preventDefault();
          if (nextPaywallLocked) {
            onOpenPaywall('lessons', course.modules[activeIndex + 1]?.number);
          } else if (nextUnlocked) {
            nextNavRef.current();
          } else {
            setLockedNavHint(
              'Complete this lesson challenge & concept quiz to unlock the next lesson.'
            );
          }
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [
    activeIndex,
    activeModule.mode,
    course.modules,
    isRunningSandbox,
    nextPaywallLocked,
    nextUnlocked,
    onOpenPaywall,
    shortcutsModalOpen,
    workspaceView,
  ]);

  return (
    <div className="flex-1 min-w-0 bg-[#F8FAFC] px-4 sm:px-6 pt-4 sm:pt-8 pb-28 md:pb-8">
      <div className="max-w-[960px] mx-auto w-full space-y-6 sm:space-y-8">
        {/* STAGE 1: LESSON HANDBOOK & STUDY COMPANION (Read Above) */}
        <section
          aria-label="Lesson Reading & Study Guide"
          className="rounded-2xl bg-white text-[#0F172A] border border-slate-200 shadow-sm p-4 sm:p-8"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0056D2]">
              {activeModule.mode === 'sandbox' && activeModule.runtime === 'sql' ? (
                <Database className="w-4 h-4" />
              ) : activeModule.mode === 'sandbox' ? (
                <Code2 className="w-4 h-4" />
              ) : activeModule.mode === 'deliverable' ? (
                <ShieldAlert className="w-4 h-4" />
              ) : (
                <ClipboardCheck className="w-4 h-4" />
              )}
              <span>
                Lesson {activeModule.number} · {activeModule.scaffoldingStage}
              </span>
            </div>
            <span className="text-xs font-medium text-[#5B6B82] tabular-nums">
              {activeModule.durationMinutes} min
            </span>
          </div>

          <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            {activeModule.title}
          </h2>

          {/* Goal-Gradient 3-Step Lesson Proximity Strip */}
          <div
            role="group"
            aria-label="Lesson completion steps"
            data-testid="lesson-step-pills"
            className="mt-4 grid grid-cols-3 gap-1.5 sm:gap-2"
          >
            <button
              type="button"
              aria-pressed={studyTab === 'handbook'}
              onClick={() => setStudyTab('handbook')}
              className={`min-h-[44px] min-w-0 px-2 sm:px-3 py-2 rounded-xl border text-left flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer ${
                studyTab === 'handbook'
                  ? 'bg-[#EFF6FF] border-[#0056D2] text-[#0F172A]'
                  : 'bg-[#F8FAFC] border-slate-200 text-[#475569] hover:border-[#0056D2]/40'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-[#0056D2] text-white text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                1
              </span>
              <span className="text-[11px] sm:text-xs font-bold truncate">Handbook</span>
            </button>

            <button
              type="button"
              aria-pressed={studyTab === 'quiz'}
              onClick={() => setStudyTab('quiz')}
              className={`min-h-[44px] min-w-0 px-2 sm:px-3 py-2 rounded-xl border text-left flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer ${
                savedModule?.quizPassed
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : studyTab === 'quiz'
                    ? 'bg-[#EFF6FF] border-[#0056D2] text-[#0F172A]'
                    : 'bg-[#F8FAFC] border-slate-200 text-[#475569] hover:border-[#0056D2]/40'
              }`}
            >
              {savedModule?.quizPassed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <span className="w-5 h-5 rounded-full bg-slate-200 text-[#0F172A] text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                  2
                </span>
              )}
              <span className="text-[11px] sm:text-xs font-bold truncate">
                {savedModule?.quizPassed ? 'Quiz Passed' : 'Quiz'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleJumpToPractice}
              className={`min-h-[44px] min-w-0 px-2 sm:px-3 py-2 rounded-xl border text-left flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer ${
                savedModule?.completed
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-[#F8FAFC] border-slate-200 text-[#475569] hover:border-[#0056D2]/40'
              }`}
            >
              {savedModule?.completed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <span className="w-5 h-5 rounded-full bg-slate-200 text-[#0F172A] text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                  3
                </span>
              )}
              <span className="text-[11px] sm:text-xs font-bold truncate">
                {savedModule?.completed ? 'Practice Done' : 'Practice'}
              </span>
            </button>
          </div>

          {/* Study Companion Navigation Tabs */}
          <div role="group" aria-label="Study companion" className="mt-3 flex w-full sm:inline-flex sm:w-auto gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-slate-200">
            <button
              type="button"
              aria-pressed={studyTab === 'handbook'}
              onClick={() => setStudyTab('handbook')}
              className={`relative flex-1 sm:flex-none inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[44px] min-w-0 px-1.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                studyTab === 'handbook'
                  ? 'text-[#0056D2]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {studyTab === 'handbook' && (
                <motion.span
                  layoutId="study-companion-tab-pill"
                  transition={SPRING_CRITICALLY_DAMPED}
                  className="absolute inset-0 rounded-lg bg-white shadow-xs"
                />
              )}
              <BookOpen className="w-3.5 h-3.5 max-[400px]:hidden shrink-0 relative z-10" />
              <span className="relative z-10">Handbook</span>
            </button>
            <button
              type="button"
              aria-pressed={studyTab === 'quiz'}
              onClick={() => setStudyTab('quiz')}
              className={`relative flex-1 sm:flex-none inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[44px] min-w-0 px-1.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                studyTab === 'quiz'
                  ? 'text-[#0056D2]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {studyTab === 'quiz' && (
                <motion.span
                  layoutId="study-companion-tab-pill"
                  transition={SPRING_CRITICALLY_DAMPED}
                  className="absolute inset-0 rounded-lg bg-white shadow-xs"
                />
              )}
              {savedModule?.quizPassed ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F2A900] relative z-10" />
              ) : (
                <HelpCircle className="w-3.5 h-3.5 max-[400px]:hidden shrink-0 relative z-10" />
              )}
              <span className="relative z-10">Quiz</span>
            </button>
            <button
              type="button"
              aria-pressed={studyTab === 'notes'}
              onClick={() => setStudyTab('notes')}
              className={`relative flex-1 sm:flex-none inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[44px] min-w-0 px-1.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                studyTab === 'notes'
                  ? 'text-[#0056D2]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {studyTab === 'notes' && (
                <motion.span
                  layoutId="study-companion-tab-pill"
                  transition={SPRING_CRITICALLY_DAMPED}
                  className="absolute inset-0 rounded-lg bg-white shadow-xs"
                />
              )}
              <StickyNote className="w-3.5 h-3.5 max-[400px]:hidden shrink-0 relative z-10" />
              <span className="relative z-10">Notes ({notes.length})</span>
            </button>
            <button
              type="button"
              aria-pressed={studyTab === 'qa'}
              onClick={() => setStudyTab('qa')}
              className={`relative flex-1 sm:flex-none inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[44px] min-w-0 px-1.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                studyTab === 'qa'
                  ? 'text-[#0056D2]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {studyTab === 'qa' && (
                <motion.span
                  layoutId="study-companion-tab-pill"
                  transition={SPRING_CRITICALLY_DAMPED}
                  className="absolute inset-0 rounded-lg bg-white shadow-xs"
                />
              )}
              <MessageSquare className="w-3.5 h-3.5 max-[400px]:hidden shrink-0 relative z-10" />
              <span className="relative z-10">Q&amp;A{ownQaCount > 0 ? ` (${ownQaCount})` : ''}</span>
            </button>
          </div>

          {/* TAB 1: ILLUSTRATED HANDBOOK + VISUAL CONCEPT MAP + LIVE EXAMPLE + MISTAKE + TRY IT */}
          {studyTab === 'handbook' && (
            <div className="mt-6 space-y-6">
              {handbook ? (
                <>
                  {/* Puzzle Piece Strip */}
                  <div className="rounded-2xl bg-[#EFF6FF] border border-[#0056D2]/15 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0056D2]">
                      <Puzzle className="w-4 h-4 text-[#F2A900] shrink-0" />
                      <span>{renderInlineFormattedText(handbook.puzzlePiece, 'light')}</span>
                    </div>
                    <p className="text-sm text-[#334155] leading-relaxed">
                      {renderInlineFormattedText(activeModule.lessonSummary, 'light')}
                    </p>
                  </div>

                  {/* Bespoke Visual Concept Map (Preserved Dark Architectural SVG Canvas) */}
                  <LessonDiagram spec={handbook.diagram} />

                  {/* Theory Section Group */}
                  <div className="space-y-4 pt-1">
                    <div className="flex items-center justify-between gap-2 px-1">
                      <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-[#0056D2]">
                        <BookOpen className="w-3.5 h-3.5 text-[#0056D2]" />
                        <span>Theory &amp; Core Concepts</span>
                      </span>
                      <span className="text-[11px] font-semibold text-[#5B6B82] tabular-nums">
                        {handbook.sections.length} Reading Cards
                      </span>
                    </div>

                    {handbook.sections.map((section, idx) => (
                      <TheoryCard
                        key={section.heading}
                        badgeLabel={`Theory · Concept ${idx + 1} of ${handbook.sections.length}`}
                        heading={section.heading}
                        explanation={section.explanation}
                        analogy={section.analogy}
                        codeSnippet={section.codeSnippet}
                      />
                    ))}
                  </div>

                  {/* Live Runnable Example (Warm Sun Marigold Card + Academic Cobalt Frame) */}
                  <div className="rounded-2xl bg-[#FEFCE8] text-[#0F172A] p-5 sm:p-6 space-y-3 border-2 border-[#0056D2]/30">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#0056D2]">
                          Walkthrough Example
                        </p>
                        <h3 className="text-sm font-extrabold text-[#0F172A] mt-0.5">
                          {renderInlineFormattedText(handbook.liveExample.title, 'light')}
                        </h3>
                      </div>

                      {activeModule.mode === 'sandbox' && (
                        <button
                          type="button"
                          onClick={handleLoadExampleIntoWorkspace}
                          className="inline-flex items-center gap-1.5 min-h-[44px] max-w-full px-3.5 py-1.5 rounded-full bg-[#F2A900] hover:bg-[#FBBF24] text-[#0F172A] text-xs font-bold text-left transition-colors cursor-pointer shadow-xs"
                        >
                          {loadedExampleBanner ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Loaded into Practice workspace Below</span>
                            </>
                          ) : (
                            <>
                              <PlayCircle className="w-3.5 h-3.5" />
                              <span>Load into Practice workspace</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-[#334155] leading-relaxed">
                      {renderInlineFormattedText(handbook.liveExample.description, 'dark')}
                    </p>

                    <pre tabIndex={0} role="region" aria-label="Code example" className="rounded-xl bg-[#FFFDF7] border border-[#0056D2]/25 p-3.5 font-mono text-xs text-[#0F172A] overflow-x-auto whitespace-pre-wrap break-words leading-relaxed">
                      {handbook.liveExample.code}
                    </pre>

                    <div className="rounded-xl bg-[#FEF3C7] border border-[#F2A900]/60 p-3 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#92400E]">
                        Expected Output
                      </p>
                      <pre className="font-mono text-xs text-[#0F172A] whitespace-pre-wrap">
                        {handbook.liveExample.expectedOutput}
                      </pre>
                    </div>
                  </div>

                  {/* Wrong vs Right Beginner Mistake Comparison */}
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                      <AlertTriangle className="w-4 h-4 text-[#F2A900] shrink-0" />
                      <span>Common Beginner Mistake: {renderInlineFormattedText(handbook.commonMistake.title, 'light')}</span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-red-50 border border-red-200 p-3 space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-red-700">
                          Wrong Way
                        </p>
                        <pre className="font-mono text-xs text-red-950 whitespace-pre-wrap leading-relaxed">
                          {handbook.commonMistake.wrongWay}
                        </pre>
                      </div>

                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                          Right Way
                        </p>
                        <pre className="font-mono text-xs text-emerald-950 whitespace-pre-wrap leading-relaxed">
                          {handbook.commonMistake.rightWay}
                        </pre>
                      </div>
                    </div>

                    <p className="text-xs text-[#334155] leading-relaxed">
                      {renderInlineFormattedText(handbook.commonMistake.whyItHappens, 'light')}
                    </p>
                  </div>

                  {/* Active Practice Prompt in Handbook */}
                  <ActivePracticeCard
                    iconVariant="tryit"
                    taskLabel="Your Turn — Apply in Practice Below"
                    instructions={handbook.tryItMission}
                    onFocusEditor={handleJumpToPractice}
                    focusEditorLabel={
                      activeModule.mode === 'sandbox'
                        ? 'Scroll to Practice workspace Below'
                        : activeModule.mode === 'deliverable'
                          ? 'Scroll to Finished work Lab'
                          : 'Scroll to the scoring checklist'
                    }
                  />
                </>
              ) : (
                <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 text-[#0F172A] p-5 space-y-3">
                  <h3 className="text-base font-extrabold text-[#0F172A]">
                    {activeModule.title}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {renderInlineFormattedText(activeModule.lessonSummary, 'light')}
                  </p>
                </div>
              )}

              {/* End-of-Reading Transition Bar -> Practice workspace Below */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleDownloadCheatSheet}
                  className="tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full border border-slate-300 hover:border-[#0056D2] bg-white text-xs font-bold text-center leading-snug text-[#0F172A] transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#0056D2]" />
                  <span>Download Cheat Sheet (.md)</span>
                </button>

                <button
                  type="button"
                  onClick={handleJumpToPractice}
                  className="tactile-press squash-cta inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold text-center leading-snug shadow-sm cursor-pointer"
                >
                  <span>
                    {activeModule.mode === 'sandbox'
                      ? 'Finished Reading? Open Practice workspace Below'
                      : activeModule.mode === 'deliverable'
                        ? 'Finished Reading? Complete Finished work Lab'
                        : 'Finished Reading? Submit your final project below'}
                  </span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: QUICK KNOWLEDGE CHECK */}
          {studyTab === 'quiz' && (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-5 space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0056D2]">
                  Quick Concept Check
                  {studyPack.knowledgeChecks.length > 1
                    ? ` · ${studyPack.knowledgeChecks.length} questions, all must be correct`
                    : ''}
                </p>
                {savedModule?.completed &&
                  !savedModule?.quizPassed &&
                  activeIndex < course.modules.length - 1 && (
                    <p className="text-xs font-semibold text-[#0F172A] bg-[#FEF3C7] border border-[#F2A900]/45 rounded-lg px-3 py-2">
                      Lesson work verified! Answer this quick check to unlock the next lesson.
                    </p>
                  )}
                {studyPack.knowledgeChecks.map((check, qIdx) => (
                  <div key={check.question} className="space-y-2.5">
                    <p className="text-sm font-bold text-[#0F172A] leading-snug">
                      {studyPack.knowledgeChecks.length > 1 ? `${qIdx + 1}. ` : ''}
                      {renderInlineFormattedText(check.question, 'light')}
                    </p>
                    <div
                      className="space-y-2"
                      role="radiogroup"
                      aria-label={`Quiz question ${qIdx + 1} answer options`}
                    >
                      {check.options.map((opt, idx) => {
                        const selected = selectedQuizOptions[qIdx] === idx;
                        const isCorrect = idx === check.correctIndex;
                        return (
                          <button
                            key={opt}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => {
                              setSelectedQuizOptions((prev) =>
                                prev.map((v, i) => (i === qIdx ? idx : v))
                              );
                              setQuizSubmitted(false);
                            }}
                            className={`w-full min-h-[44px] text-left p-3.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                              quizSubmitted && isCorrect
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                                : quizSubmitted && selected && !isCorrect
                                  ? 'bg-red-50 border-red-400 text-red-950'
                                  : selected
                                    ? 'bg-[#0056D2] border-[#0056D2] text-white'
                                    : 'bg-white border-slate-200 text-[#0F172A] hover:border-[#0056D2]'
                            }`}
                          >
                            {renderInlineFormattedText(opt, 'light')}
                            {quizSubmitted && isCorrect && (
                              <span className="ml-2 font-extrabold">(correct answer)</span>
                            )}
                            {quizSubmitted && selected && !isCorrect && (
                              <span className="ml-2 font-extrabold">(your answer — incorrect)</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && selectedQuizOptions[qIdx] !== check.correctIndex && (
                      <p className="text-xs text-red-950 bg-red-50 border border-red-300 rounded-xl p-3 leading-relaxed">
                        <strong>Review:</strong>{' '}
                        {renderInlineFormattedText(check.explanation, 'light')}
                      </p>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  disabled={selectedQuizOptions.some((opt) => opt === null)}
                  onClick={handleCheckQuiz}
                  className="tactile-press min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold disabled:opacity-40 cursor-pointer shadow-sm"
                >
                  Check Answer{studyPack.knowledgeChecks.length > 1 ? 's' : ''}
                </button>

                <div aria-live="polite">
                  {quizSubmitted &&
                    studyPack.knowledgeChecks.every(
                      (check, idx) => selectedQuizOptions[idx] === check.correctIndex
                    ) && (
                      <motion.div
                        key={`quiz-pass-${quizCelebrateKey}`}
                        initial={{ opacity: 0, scale: 0.94, y: 6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                        className="mt-2 rounded-xl bg-emerald-50 border border-emerald-400 p-3.5 text-xs text-emerald-950 space-y-1.5"
                      >
                        <div className="flex items-center gap-2 font-extrabold text-emerald-800">
                          <motion.span
                            initial={{ rotate: -20, scale: 0.5 }}
                            animate={{ rotate: [0, 12, -8, 0], scale: [0.7, 1.18, 1] }}
                            transition={{ duration: 0.45 }}
                            className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#F2A900] text-[#0F172A]"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </motion.span>
                          <span>Quiz Passed — Great Understanding!</span>
                        </div>
                        {studyPack.knowledgeChecks.map((check) => (
                          <p key={check.question} className="leading-relaxed">
                            {renderInlineFormattedText(check.explanation, 'light')}
                          </p>
                        ))}
                      </motion.div>
                    )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TIMESTAMPED LESSON NOTES */}
          {studyTab === 'notes' && (
            <div className="mt-6 space-y-4">
              <form onSubmit={handleAddNote} className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#0056D2]">
                  <span>Lesson {activeModule.number} Notes</span>
                  <span>Saved automatically</span>
                </div>
                <textarea
                  rows={3}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Write down a takeaway, command syntax, or reminder..."
                  className="w-full rounded-xl bg-[#F8FAFC] border border-slate-300 p-3 text-xs text-[#0F172A] focus:outline-none focus:border-[#0056D2]"
                />
                <button
                  type="submit"
                  className="tactile-press px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer"
                >
                  Save Lesson Note
                </button>
              </form>

              {notes.length === 0 ? (
                <p className="text-xs text-[#5B6B82] pt-2">
                  No notes yet for Lesson {activeModule.number}.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {notes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#0056D2]">
                          {n.timestampLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteNote(n.id)}
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                          aria-label="Delete note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[#334155] leading-relaxed">{n.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: LESSON Q&A FORUM */}
          {studyTab === 'qa' && (
            <div className="mt-6 space-y-4">
              <form onSubmit={handleSubmitQa} className="flex gap-2">
                <input
                  type="text"
                  value={qaInput}
                  onChange={(e) => setQaInput(e.target.value)}
                  placeholder="Ask a question about this lesson..."
                  className="flex-1 min-w-0 rounded-xl bg-[#F8FAFC] border border-slate-300 px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:border-[#0056D2]"
                />
                <button
                  type="submit"
                  className="tactile-press px-4 py-2 rounded-xl bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  Post
                </button>
              </form>

              <p className="text-[11px] text-[#5B6B82] leading-relaxed">
                Questions you post are saved in your account. The two sample
                questions below are written by Apex Academy to show the kind
                of thing learners ask — they are not posts from real
                learners, and they have no like counts.
              </p>

              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {combinedQa.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#5B6B82]">
                      {q.sample ? (
                        <span className="inline-flex items-center rounded-full bg-[#FFFBEB] border border-[#F2A900]/60 px-2 py-0.5 font-extrabold uppercase tracking-[0.04em] text-[#92400E]">
                          Sample question — not a real learner
                        </span>
                      ) : (
                        <>
                          <span className="font-bold text-[#0F172A]">
                            {q.author} · {q.role}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpvoteQaPost(activeModule.id, q)}
                            aria-label={`Mark question helpful (${q.upvotes} so far)`}
                            className="inline-flex items-center gap-1 font-bold text-[#0056D2] hover:text-[#0041A3] cursor-pointer tabular-nums"
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span>{q.upvotes}</span>
                          </button>
                        </>
                      )}
                    </div>
                    <p className="font-semibold text-[#0F172A]">
                      {renderInlineFormattedText(q.question, 'light')}
                    </p>
                    {q.reply && (
                      <p className="text-[#475569] leading-relaxed pt-1 border-t border-slate-200">
                        {q.sample && (
                          <strong className="text-[#0F172A]">Sample answer: </strong>
                        )}
                        {renderInlineFormattedText(q.reply, 'light')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* STAGE 2: PRACTICE WORKSPACE & SANDBOX BELOW THE LESSON */}
        <ScrollReveal yOffset={18}>
          <section
            ref={practiceSectionRef}
            id="practice-sandbox-section"
            aria-label="Interactive Practice Workspace"
            className="scroll-mt-48 md:scroll-mt-40 rounded-2xl bg-white border border-slate-200 shadow-md overflow-hidden"
          >
            {/* Top Toolbar & Practice Brief (Daylight Surface) */}
            <div className="p-4 sm:p-8 border-b border-slate-200 bg-white space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={revealedHints >= studyPack.hints.length}
                    onClick={handleRevealHint}
                    title="Reveal Next Hint (Alt+H)"
                    className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-[#EFF6FF] border border-[#0056D2]/25 hover:border-[#0056D2] text-xs font-bold text-[#0056D2] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-[#F2A900]" />
                    <span>
                      {revealedHints >= studyPack.hints.length
                        ? `All Hints (${studyPack.hints.length}/${studyPack.hints.length})`
                        : `Hint (${revealedHints}/${studyPack.hints.length})`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScratchpadOpen((open) => !open)}
                    aria-expanded={scratchpadOpen}
                    title="Toggle Isolated Scratchpad (Alt+S)"
                    data-testid="toggle-scratchpad-btn"
                    className={`tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      scratchpadOpen
                        ? 'bg-[#0056D2] border-[#0056D2] text-white shadow-xs'
                        : 'bg-[#F8FAFC] border-slate-200 hover:border-[#0056D2]/45 text-[#0F172A]'
                    }`}
                  >
                    <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                    <span>Scratchpad</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShortcutsModalOpen(true)}
                    aria-haspopup="dialog"
                    aria-expanded={shortcutsModalOpen}
                    title="Keyboard Shortcuts (? or Ctrl+K)"
                    data-testid="open-shortcuts-modal-btn"
                    className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 hover:border-[#0056D2]/45 text-xs font-semibold text-[#334155] hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
                  >
                    <Keyboard className="w-3.5 h-3.5 text-[#0056D2] shrink-0" />
                    <span className="hidden sm:inline">Shortcuts</span>
                    <kbd className="rounded bg-white border border-slate-300 px-1.5 py-0.5 font-mono text-[10px] text-[#0F172A]">
                      ?
                    </kbd>
                  </button>
                </div>

                {savedModule?.completed && (
                  <div className="inline-flex items-center min-h-[44px] p-1 rounded-lg bg-[#F1F5F9] border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setWorkspaceView('work')}
                      className={`relative inline-flex items-center min-h-[36px] px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                        workspaceView === 'work'
                          ? 'text-white'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {workspaceView === 'work' && (
                        <motion.span
                          layoutId="workspace-view-pill"
                          transition={SPRING_CRITICALLY_DAMPED}
                          className="absolute inset-0 rounded-md bg-[#0056D2] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">Your Work</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setWorkspaceView('solution')}
                      className={`relative inline-flex items-center min-h-[36px] px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                        workspaceView === 'solution'
                          ? 'text-white'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {workspaceView === 'solution' && (
                        <motion.span
                          layoutId="workspace-view-pill"
                          transition={SPRING_CRITICALLY_DAMPED}
                          className="absolute inset-0 rounded-md bg-[#0056D2] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">Reference Solution</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Collapsible Isolated Live Scratchpad Drawer */}
              {scratchpadOpen && (
                <div
                  data-testid="workspace-scratchpad-drawer"
                  className="rounded-xl bg-[#FFFBEB] border-2 border-[#0056D2]/35 p-4 sm:p-5 text-[#0F172A] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FlaskConical className="w-4 h-4 text-[#0056D2] shrink-0" />
                      <div>
                        <h4 className="text-xs font-extrabold text-[#0F172A]">
                          Isolated Experiment Scratchpad ({activeModule.runtime?.toUpperCase() ?? 'JS'})
                        </h4>
                        <p className="text-[11px] text-[#475569]">
                          Test ideas freely without modifying your solution or test results.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {activeModule.mode === 'sandbox' && scratchpadCode.trim().length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setCodeDraft(scratchpadCode);
                            setWorkspaceView('work');
                            setScratchCopied(true);
                            window.setTimeout(() => setScratchCopied(false), 1800);
                          }}
                          className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg bg-white border border-[#0056D2]/25 hover:border-[#0056D2] text-xs font-semibold text-[#0F172A] cursor-pointer whitespace-nowrap"
                        >
                          <Copy className="w-3.5 h-3.5 text-[#0056D2]" />
                          <span>{scratchCopied ? 'Copied to Editor' : 'Copy to Editor'}</span>
                        </button>
                      )}
                      {scratchpadCode.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setScratchpadCode('');
                            setScratchpadLogs([]);
                            setScratchpadError(null);
                            setScratchpadDurationMs(null);
                            setScratchpadSqlPreview(null);
                            setScratchpadPromptPreview(null);
                            onUpdateModuleProgress(course.id, activeModule.id, {
                              completed: Boolean(savedModule?.completed),
                              completedAt: savedModule?.completedAt ?? null,
                              codeDraft: activeModule.mode === 'sandbox' ? codeDraft : savedModule?.codeDraft,
                              scratchpadCode: '',
                              deliverableValues:
                                activeModule.mode === 'deliverable'
                                  ? deliverableValues
                                  : savedModule?.deliverableValues,
                              quizPassed: savedModule?.quizPassed,
                              revealedHintCount: revealedHints,
                              notes,
                              rubricSubmission: savedModule?.rubricSubmission,
                            });
                          }}
                          className="tactile-press inline-flex items-center gap-1 min-h-[44px] px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-xs font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Clear</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isRunningScratchpad}
                        onClick={() => void handleRunScratchpad()}
                        className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-1.5 rounded-full bg-[#F2A900] hover:bg-[#FBBF24] text-[#0F172A] text-xs font-bold cursor-pointer whitespace-nowrap disabled:opacity-60 shadow-xs"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{isRunningScratchpad ? 'Running...' : 'Run Scratch'}</span>
                      </button>
                    </div>
                  </div>

                  <label htmlFor="scratchpad-editor" className="sr-only">
                    Scratchpad Code Editor
                  </label>
                  <textarea
                    id="scratchpad-editor"
                    rows={5}
                    value={scratchpadCode}
                    onChange={(e) => setScratchpadCode(e.target.value)}
                    onBlur={() => {
                      if ((savedModule?.scratchpadCode ?? '') !== scratchpadCode) {
                        onUpdateModuleProgress(course.id, activeModule.id, {
                          completed: Boolean(savedModule?.completed),
                          completedAt: savedModule?.completedAt ?? null,
                          codeDraft: activeModule.mode === 'sandbox' ? codeDraft : savedModule?.codeDraft,
                          scratchpadCode,
                          deliverableValues:
                            activeModule.mode === 'deliverable'
                              ? deliverableValues
                              : savedModule?.deliverableValues,
                          quizPassed: savedModule?.quizPassed,
                          revealedHintCount: revealedHints,
                          notes,
                          rubricSubmission: savedModule?.rubricSubmission,
                        });
                      }
                    }}
                    placeholder={
                      activeModule.runtime === 'sql'
                        ? 'Try exploratory SELECT queries against the seed tables...'
                        : activeModule.runtime === 'python'
                          ? '# Experiment freely with print(...) or helper functions...'
                          : '// Test snippets safely with console.log(...)...'
                    }
                    spellCheck={false}
                    className="w-full rounded-xl bg-[#FFFDF7] border border-[#0056D2]/25 focus:border-[#0056D2] focus:ring-2 focus:ring-[#F2A900]/35 p-3 font-mono text-xs text-[#0F172A] placeholder:text-[#5B6B82] focus:outline-none leading-relaxed"
                  />

                  {scratchpadError && (
                    <div className="rounded-lg bg-red-50 border border-red-300 px-3 py-2 text-xs font-mono text-red-900">
                      {scratchpadError}
                    </div>
                  )}

                  {scratchpadSqlPreview && (
                    <div className="rounded-lg bg-white border border-[#0056D2]/25 p-3 overflow-x-auto">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#0056D2] mb-1.5">
                        <span>Scratchpad Query Result</span>
                        <span className="tabular-nums text-[#5B6B82]">
                          {scratchpadSqlPreview.rows.length} rows
                          {scratchpadDurationMs !== null ? ` · ${scratchpadDurationMs}ms` : ''}
                        </span>
                      </div>
                      {scratchpadSqlPreview.rows.length > 0 && (
                        <table className="w-full text-left border-collapse font-mono text-xs">
                          <thead>
                            <tr className="border-b border-[#0056D2]/20 bg-[#FEF3C7]/60 text-[#0F172A]">
                              {scratchpadSqlPreview.columns.map((col) => (
                                <th key={col} className="py-1.5 px-2 font-bold">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 text-[#0F172A]">
                            {scratchpadSqlPreview.rows.slice(0, 6).map((row, idx) => (
                              <tr key={idx}>
                                {scratchpadSqlPreview.columns.map((col) => (
                                  <td key={col} className="py-1.5 px-2 tabular-nums">
                                    {row[col] === null || row[col] === undefined ? 'NULL' : String(row[col])}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}

                  {scratchpadPromptPreview && (
                    <div className="rounded-lg bg-white border border-[#0056D2]/25 p-3 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#0056D2]">
                        <span>Scratchpad Prompt Preview</span>
                        <span className="tabular-nums font-mono text-[#5B6B82]">
                          ~{scratchpadPromptPreview.estimatedTokens} tokens
                          {scratchpadDurationMs !== null ? ` · ${scratchpadDurationMs}ms` : ''}
                        </span>
                      </div>
                      {scratchpadPromptPreview.renderedPrompts.slice(0, 2).map((rp) => (
                        <div key={rp.label} className="rounded bg-[#FEFCE8] border border-[#F2A900]/45 p-2 text-[11px]">
                          <p className="font-bold text-[#92400E]">{rp.label}</p>
                          <p className="font-mono text-[#0F172A] mt-0.5">{rp.simulatedOutput}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {scratchpadLogs.length > 0 && (
                    <div className="rounded-lg bg-white border border-[#0056D2]/25 p-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#0056D2]">
                        <span>Scratchpad Stdout</span>
                        {scratchpadDurationMs !== null && (
                          <span className="font-mono text-[#5B6B82] tabular-nums">
                            {scratchpadDurationMs}ms
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-xs text-[#0F172A] space-y-0.5 max-h-24 overflow-y-auto">
                        {scratchpadLogs.map((line, i) => (
                          <div key={`${i}-${line}`}>&gt; {line}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Revealed Progressive Hints Drawer */}
              {revealedHints > 0 && (
                <div className="rounded-xl bg-[#FFFBEB] border border-[#F2A900]/45 p-4 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                    Progressive Hints
                  </p>
                  {studyPack.hints.slice(0, revealedHints).map((hint, idx) => (
                    <p key={hint} className="text-xs text-[#334155] leading-relaxed">
                      <strong className="text-[#0F172A]">Hint {idx + 1}:</strong>{' '}
                      {renderInlineFormattedText(hint, 'light')}
                    </p>
                  ))}
                </div>
              )}

              {!(workspaceView === 'solution' && savedModule?.completed) && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0056D2]">
                        {getRuntimeLabel(activeModule)}
                      </p>
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] mt-0.5">
                        {renderInlineFormattedText(activeModule.deliverableTitle, 'light')}
                      </h3>
                    </div>

                    {activeModule.mode === 'sandbox' && (
                      <button
                        type="button"
                        onClick={handleResetStarter}
                        title="Reset Starter Code (Ctrl+Shift+R)"
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-[#F1F5F9] hover:bg-slate-200 border border-slate-200 text-xs font-semibold text-[#0F172A] cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#0056D2]" />
                        <span>Reset Starter</span>
                      </button>
                    )}
                  </div>

                  <ActivePracticeCard
                    iconVariant={
                      activeModule.mode === 'rubric'
                        ? 'capstone'
                        : activeModule.mode === 'deliverable'
                          ? 'lab'
                          : 'code'
                    }
                    taskLabel={
                      activeModule.mode === 'rubric'
                        ? 'Your final-project task'
                        : activeModule.mode === 'deliverable'
                          ? 'Your Lab Task'
                          : 'Your Coding Task'
                    }
                    instructions={activeModule.deliverablePrompt}
                    acceptanceCriteria={activeModule.acceptanceCriteria}
                    sandboxResults={activeModule.mode === 'sandbox' ? sandboxResults : undefined}
                    totalChecks={
                      activeModule.mode === 'sandbox' ? activeModule.sandboxTests?.length : undefined
                    }
                    allPassed={activeModule.mode === 'sandbox' ? editorAllPassed : undefined}
                    shortcutHint={
                      activeModule.mode === 'sandbox' ? 'Shift+Enter / Ctrl+Enter to Run' : undefined
                    }
                  />
                </div>
              )}
            </div>

            {/* Unlocked Staff Reference Solution Walkthrough (Warm Sun Marigold + Academic Cobalt Frame) */}
            {workspaceView === 'solution' && savedModule?.completed ? (
              <div className="bg-[#FEFCE8] border-t-2 border-[#0056D2]/25 p-6 sm:p-8 flex flex-col space-y-4 text-[#0F172A]">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0056D2]">
                    Verified Reference Solution
                  </p>
                  <h3 className="text-base font-extrabold text-[#0F172A] mt-0.5">
                    Staff Exemplar — {activeModule.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                    Compare your verified implementation against the staff reference pattern below.
                  </p>
                </div>

                <pre tabIndex={0} role="region" aria-label="Expected output" className="rounded-xl bg-[#FFFDF7] border border-[#0056D2]/30 p-4 font-mono text-xs sm:text-sm text-[#0F172A] overflow-x-auto whitespace-pre-wrap leading-relaxed">
                  {studyPack.referenceSolution}
                </pre>
              </div>
            ) : (
              <>
                {/* MODE 1: MULTI-RUNTIME CODE SANDBOX (Sun Marigold Stage + Academic Cobalt Frame) */}
                {activeModule.mode === 'sandbox' && (
                  <div className="bg-[#FEFCE8] border-t-2 border-[#0056D2]/25 p-4 sm:p-7 space-y-4 text-[#0F172A]">
                    {/* Multi-File Explorer Strip */}
                    <div className="flex flex-wrap items-center gap-1.5 pb-1">
                      {inspectableFiles.map((file) => {
                        const isSelected = selectedFileTab === file.filename;
                        return (
                          <button
                            key={file.filename}
                            type="button"
                            onClick={() => setSelectedFileTab(file.filename)}
                            className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                              isSelected
                                ? 'border-[#0056D2] text-[#0F172A]'
                                : 'bg-white border-[#0056D2]/20 text-[#334155] hover:border-[#0056D2] hover:text-[#0F172A]'
                            }`}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId="sandbox-file-explorer-pill"
                                transition={SPRING_CRITICALLY_DAMPED}
                                className="absolute inset-0 rounded-lg bg-[#F2A900] shadow-2xs"
                              />
                            )}
                            <FileCode2 className="w-3.5 h-3.5 text-[#0056D2] relative z-10" />
                            <span className="relative z-10">{file.filename}</span>
                            {file.readOnly && (
                              <span className="text-[10px] text-[#5B6B82] relative z-10">(read-only)</span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Editor OR Read-Only Fixture Viewer */}
                    <div className="flex flex-col space-y-2.5">
                      {activeInspectFile?.readOnly ? (
                        <pre tabIndex={0} role="region" aria-label="Read-only file contents" className="w-full min-h-[260px] rounded-xl bg-white border border-[#0056D2]/25 p-4 font-mono text-xs text-[#0F172A] overflow-auto whitespace-pre-wrap leading-relaxed">
                          {activeInspectFile.content}
                        </pre>
                      ) : (
                        <motion.div
                          key={`editor-frame-${sandboxSuccessKey}`}
                          animate={
                            sandboxSuccessKey > 0 && editorAllPassed
                              ? {
                                  boxShadow: [
                                    '0 0 0 0 rgba(242, 169, 0, 0.7)',
                                    '0 0 0 8px rgba(242, 169, 0, 0)',
                                  ],
                                }
                              : { boxShadow: '0 0 0 0 rgba(0, 0, 0, 0)' }
                          }
                          transition={{ duration: 0.65 }}
                          className="flex flex-col rounded-xl"
                        >
                          <label htmlFor="sandbox-editor" className="sr-only">
                            Code editor. Tab inserts indentation; press Shift+Tab to move out of the editor.
                          </label>
                          <textarea
                            ref={editorRef}
                            id="sandbox-editor"
                            value={codeDraft}
                            onChange={(e) => setCodeDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || e.shiftKey)) {
                                e.preventDefault();
                                if (!isRunningSandbox) {
                                  void handleRunSandbox();
                                }
                                return;
                              }
                              if (e.key === 'Tab' && e.shiftKey) {
                                // Shift+Tab leaves the editor (no keyboard trap);
                                // plain Tab inserts indentation.
                                return;
                              }
                              if (e.key === 'Tab') {
                                e.preventDefault();
                                const target = e.currentTarget;
                                const start = target.selectionStart;
                                const end = target.selectionEnd;
                                const nextValue = `${codeDraft.slice(0, start)}  ${codeDraft.slice(end)}`;
                                setCodeDraft(nextValue);
                                window.requestAnimationFrame(() => {
                                  target.selectionStart = start + 2;
                                  target.selectionEnd = start + 2;
                                });
                              }
                            }}
                            spellCheck={false}
                            rows={12}
                            className={`w-full min-h-[260px] rounded-xl bg-[#FFFDF7] border-2 p-4 font-mono text-xs sm:text-sm text-[#0F172A] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#F2A900]/40 transition-colors ${
                              editorAllPassed
                                ? 'border-[#F2A900] focus:border-[#0056D2]'
                                : 'border-[#0056D2]/30 focus:border-[#0056D2]'
                            }`}
                          />
                        </motion.div>
                      )}

                      {editorAllPassed && (
                        <motion.div
                          key={`editor-success-${sandboxSuccessKey}`}
                          initial={{ opacity: 0, y: 6, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                          className="rounded-xl bg-[#FEF3C7] border-2 border-[#0056D2] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#0F172A]"
                        >
                          <div className="flex items-center gap-2.5 font-bold">
                            <motion.span
                              initial={{ rotate: -20, scale: 0.5 }}
                              animate={{ rotate: [0, 14, -8, 0], scale: [0.7, 1.2, 1] }}
                              transition={{ duration: 0.45 }}
                              className="w-6 h-6 rounded-lg bg-[#F2A900] text-[#0F172A] flex items-center justify-center shrink-0"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                            </motion.span>
                            <span>
                              Spot On! Your solution passed all {sandboxResults?.length ?? 0} checks.
                            </span>
                          </div>
                          {!savedModule?.quizPassed && activeIndex < course.modules.length - 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                setStudyTab('quiz');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="inline-flex items-center min-h-[44px] px-3.5 py-1 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white font-extrabold text-[11px] whitespace-nowrap cursor-pointer"
                            >
                              Take Quiz →
                            </button>
                          )}
                        </motion.div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="text-xs font-medium text-[#475569]">
                        {savedModule?.completed
                          ? 'Checks passed — reference solution unlocked above'
                          : activeModule.runtime === 'sql'
                            ? 'Run the query to see the result table and pass the checks'
                            : activeModule.runtime === 'prompt'
                              ? 'Compile prompt fixtures to verify structure & safety rules'
                              : activeModule.runtime === 'python'
                                ? 'Use print() to inspect values; press Shift+Enter or Ctrl+Enter to run'
                                : 'Use console.log() to inspect values; press Shift+Enter or Ctrl+Enter to run'}
                      </span>

                      <button
                        type="button"
                        disabled={isRunningSandbox}
                        onClick={() => void handleRunSandbox()}
                        title="Run and check (Shift+Enter or Ctrl/Cmd+Enter)"
                        className="tactile-press squash-cta inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#F2A900] hover:bg-[#FBBF24] text-[#0F172A] text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap shadow-sm border border-[#0056D2]/20"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>
                          {isRunningSandbox ? 'Running checks...' : 'Run and check'}
                        </span>
                        <kbd className="hidden sm:inline-block rounded bg-[#0F172A]/10 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#0F172A]">
                          ⇧↵
                        </kbd>
                      </button>
                    </div>

                    {/* Labor Illusion Transparent Verification Step Feed */}
                    <AnimatePresence>
                      {verifyStage !== null && (
                        <LaborIllusionStepper
                          title={`Evaluating ${getRuntimeLabel(activeModule)}`}
                          activeStep={verifyStage}
                          steps={
                            [
                              { id: 'compile', label: 'Preparing runtime & scoping workspace tests' },
                              { id: 'execute', label: `Running ${activeModule.sandboxTests?.length ?? 1} automatic checks` },
                              { id: 'verify', label: 'Recording progress & checking unlock state' },
                            ] as LaborStep[]
                          }
                        />
                      )}
                    </AnimatePresence>

                    {/* SQL Live Relational Result Grid */}
                    {sqlPreview && (
                      <div className="rounded-xl bg-white border border-[#0056D2]/25 p-3.5 space-y-2 overflow-x-auto">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#0056D2]">
                          <span>Query Result Grid</span>
                          <span className="tabular-nums text-[#5B6B82]">
                            {sqlPreview.rows.length} rows
                          </span>
                        </div>
                        {sqlPreview.rows.length === 0 ? (
                          <p className="text-xs text-[#5B6B82] font-mono">
                            (0 rows returned)
                          </p>
                        ) : (
                          <table className="w-full text-left border-collapse font-mono text-xs">
                            <thead>
                              <tr className="border-b border-[#0056D2]/20 bg-[#FEF3C7]/60 text-[#0F172A]">
                                {sqlPreview.columns.map((col) => (
                                  <th key={col} className="py-1.5 px-2.5 font-bold">
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-[#0F172A]">
                              {sqlPreview.rows.slice(0, 10).map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {sqlPreview.columns.map((col) => (
                                    <td key={col} className="py-1.5 px-2.5 tabular-nums">
                                      {row[col] === null || row[col] === undefined
                                        ? 'NULL'
                                        : String(row[col])}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    )}

                    {/* Prompt Execution Preview */}
                    {promptPreview && (
                      <div className="rounded-xl bg-white border border-[#0056D2]/25 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#0056D2]">
                          <span>Prompt Fixture Evaluation Preview</span>
                          <span className="tabular-nums font-mono text-[#5B6B82]">
                            ~{promptPreview.estimatedTokens} tokens
                          </span>
                        </div>
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                          {promptPreview.renderedPrompts.map((rp) => (
                            <div
                              key={rp.label}
                              className="rounded-lg bg-[#FFFBEB] border border-[#F2A900]/50 p-2.5 text-xs space-y-1"
                            >
                              <p className="font-bold text-[#92400E]">{rp.label}</p>
                              <pre className="font-mono text-[11px] text-[#0F172A] whitespace-pre-wrap">
                                {rp.simulatedOutput}
                              </pre>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Live Console / Stdout Output */}
                    {sandboxLogs.length > 0 && (
                      <div className="rounded-xl bg-white border border-[#0056D2]/25 p-3.5 space-y-1.5">
                        <div className="flex items-center gap-2 text-[11px] font-bold text-[#0056D2]">
                          <Terminal className="w-3.5 h-3.5" />
                          <span>Live Console Output</span>
                        </div>
                        <div className="font-mono text-xs text-[#0F172A] space-y-1 max-h-28 overflow-y-auto">
                          {sandboxLogs.map((line, i) => (
                            <div key={`${i}-${line}`} className="truncate">
                              &gt; {line}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {sandboxError && (
                      <div className="rounded-xl bg-red-50 border border-red-300 p-4 text-xs text-red-900">
                        {sandboxError}
                      </div>
                    )}

                    {sandboxResults && (
                      <motion.div
                        key={`results-${sandboxSuccessKey}-${sandboxResults.filter((r) => r.passed).length}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22 }}
                        className={`rounded-xl bg-white border-2 p-4 space-y-2.5 ${
                          editorAllPassed ? 'border-[#F2A900]' : 'border-[#0056D2]/30'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#0F172A]">
                          <span>Automated Unit Test Results</span>
                          <div className="flex items-center gap-3 tabular-nums">
                            {sandboxDurationMs !== null && (
                              <span className="font-mono text-[11px] font-semibold text-[#5B6B82]">
                                Executed in {sandboxDurationMs}ms
                              </span>
                            )}
                            <span className="text-[#0056D2]">
                              {sandboxResults.filter((r) => r.passed).length}/
                              {sandboxResults.length} Passed
                            </span>
                          </div>
                        </div>

                        {sandboxResults.map((res, idx) => (
                          <motion.div
                            key={res.id}
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05, duration: 0.18 }}
                            className="flex items-start gap-2.5 text-xs pt-2 border-t border-slate-200"
                          >
                            {res.passed ? (
                              <motion.span
                                initial={{ scale: 0.4, rotate: -20 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: 'spring', stiffness: 460, damping: 18, delay: idx * 0.05 }}
                                className="mt-0.5 shrink-0"
                              >
                                <CheckCircle2 className="w-4 h-4 text-[#F2A900]" />
                              </motion.span>
                            ) : (
                              <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="font-semibold text-[#0F172A]">
                                  {res.passed ? 'PASS' : 'FAIL'} — {res.label}
                                </p>
                                {res.durationMs !== undefined && (
                                  <span className="font-mono text-[10px] text-[#5B6B82] tabular-nums shrink-0">
                                    {res.durationMs}ms
                                  </span>
                                )}
                              </div>
                              <p className="text-[#475569] mt-0.5">
                                Expected: {res.expectedDescription}
                                {res.error ? ` (Error: ${res.error})` : ''}
                              </p>
                              {!res.passed && res.actualValue !== undefined && (
                                <div className="mt-1.5 rounded-lg bg-red-50/75 border border-red-300 px-2.5 py-1.5 font-mono text-[11px] space-y-0.5">
                                  <p className="text-emerald-800">
                                    <span className="text-[#475569]">Expected:</span> {res.expectedDescription}
                                  </p>
                                  <p className="text-red-700 break-all">
                                    <span className="text-[#475569]">Received:</span> {res.actualValue}
                                  </p>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))}

                        {/* Tesler's Law Contextual Failure Diagnostic & Next Hint */}
                        {(() => {
                          const failedTests = sandboxResults.filter((r) => !r.passed);
                          if (failedTests.length === 0) return null;
                          const firstFailure = failedTests[0];
                          const nextHintIndex = Math.min(
                            studyPack.hints.length - 1,
                            Math.max(0, revealedHints)
                          );
                          const hasUnrevealedHint = revealedHints < studyPack.hints.length;
                          const shownHint =
                            revealedHints > 0
                              ? studyPack.hints[Math.min(revealedHints - 1, studyPack.hints.length - 1)]
                              : studyPack.hints[0];

                          return (
                            <div
                              role="status"
                              className="mt-3 rounded-xl bg-[#FFFBEB] border border-[#0056D2]/30 p-3.5 text-xs space-y-2 text-[#0F172A]"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 font-extrabold text-[#0056D2]">
                                  <Lightbulb className="w-4 h-4 text-[#F2A900] shrink-0" />
                                  <span>
                                    Why {failedTests.length} check{failedTests.length === 1 ? '' : 's'} failed &amp; Next Hint
                                  </span>
                                </span>
                                {hasUnrevealedHint && (
                                  <button
                                    type="button"
                                    onClick={handleRevealHint}
                                    className="tactile-press min-h-[44px] px-3 py-1.5 rounded-lg bg-[#F2A900] hover:bg-[#FBBF24] text-[#0F172A] text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
                                  >
                                    Reveal Hint #{nextHintIndex + 1}
                                  </button>
                                )}
                              </div>
                              <p className="text-[#334155] leading-relaxed">
                                Focus on <strong className="text-[#0F172A]">{firstFailure.label}</strong>: verify your implementation satisfies{' '}
                                <span className="font-semibold text-[#0056D2]">{firstFailure.expectedDescription}</span>.
                                {firstFailure.actualValue !== undefined
                                  ? ` Your code currently produced ${firstFailure.actualValue}.`
                                  : ''}
                                {firstFailure.error ? ` Runtime reported: ${firstFailure.error}.` : ''}
                              </p>
                              {shownHint && revealedHints > 0 && (
                                <p className="text-[#334155] leading-relaxed pt-1 border-t border-[#F2A900]/30">
                                  <strong className="text-[#92400E]">Hint {revealedHints}:</strong>{' '}
                                  {renderInlineFormattedText(shownHint, 'dark')}
                                </p>
                              )}
                              {handbook?.commonMistake && (
                                <p className="text-[11px] text-[#475569]">
                                  Watch out for: <span className="text-[#0F172A] font-semibold">{handbook.commonMistake.title}</span>
                                </p>
                              )}
                            </div>
                          );
                        })()}
                      </motion.div>
                    )}
                  </div>
                )}

                {/* MODE 2: DELIVERABLE WORKSHEET (Daylight Form Surface) */}
                {activeModule.mode === 'deliverable' && (
                  <form
                    onSubmit={handleVerifyDeliverable}
                    className="p-6 sm:p-8 bg-white text-[#0F172A] space-y-5"
                  >
                    <div className="space-y-5">
                      {(activeModule.deliverableFields ?? []).map((field) => {
                        const value = deliverableValues[field.id] ?? '';
                        const error = deliverableErrors[field.id];
                        const liveValid = isDeliverableFieldValid(field, value);

                        return (
                          <div key={field.id} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor={`field-${field.id}`}
                                className="block text-xs font-bold text-[#0F172A]"
                              >
                                {renderInlineFormattedText(field.label, 'light')}
                              </label>
                              {liveValid && (
                                <motion.span
                                  initial={{ scale: 0.6, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0056D2]"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#F2A900]" />
                                  <span>Looks good</span>
                                </motion.span>
                              )}
                            </div>

                            {field.type === 'textarea' ? (
                              <textarea
                                id={`field-${field.id}`}
                                rows={3}
                                value={value}
                                onChange={(e) =>
                                  setDeliverableValues((prev) => ({
                                    ...prev,
                                    [field.id]: e.target.value,
                                  }))
                                }
                                placeholder={field.placeholder}
                                className={`w-full rounded-xl bg-[#F8FAFC] border px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#5B6B82] focus:outline-none transition-colors ${
                                  liveValid
                                    ? 'border-[#0056D2]/60 focus:border-[#0056D2]'
                                    : 'border-slate-300 focus:border-[#0056D2]'
                                }`}
                              />
                            ) : field.type === 'select' ? (
                              <select
                                id={`field-${field.id}`}
                                value={value}
                                onChange={(e) =>
                                  setDeliverableValues((prev) => ({
                                    ...prev,
                                    [field.id]: e.target.value,
                                  }))
                                }
                                className={`w-full rounded-xl bg-[#F8FAFC] border px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none transition-colors ${
                                  liveValid
                                    ? 'border-[#0056D2]/60 focus:border-[#0056D2]'
                                    : 'border-slate-300 focus:border-[#0056D2]'
                                }`}
                              >
                                <option value="">{field.placeholder}</option>
                                {(field.options ?? []).map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                id={`field-${field.id}`}
                                type={field.type}
                                step="any"
                                value={value}
                                onChange={(e) =>
                                  setDeliverableValues((prev) => ({
                                    ...prev,
                                    [field.id]: e.target.value,
                                  }))
                                }
                                placeholder={field.placeholder}
                                className={`w-full rounded-xl bg-[#F8FAFC] border px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#5B6B82] focus:outline-none transition-colors ${
                                  liveValid
                                    ? 'border-[#0056D2]/60 focus:border-[#0056D2]'
                                    : 'border-slate-300 focus:border-[#0056D2]'
                                }`}
                              />
                            )}

                            <p className="text-[11px] text-[#5B6B82]">{renderInlineFormattedText(field.helperText, 'light')}</p>
                            {error && (
                              <p className="flex items-center gap-1.5 text-xs text-red-600 font-medium">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>{error}</span>
                              </p>
                            )}
                          </div>
                        );
                      })}

                      {deliverableNotice && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.96, y: 6 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={SPRING_SNAPPY}
                          className="rounded-xl bg-[#EFF6FF] border border-[#0056D2]/30 p-4 flex items-center gap-2.5 text-xs font-semibold text-[#0F172A]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0" />
                          <span>{deliverableNotice}</span>
                        </motion.div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                      <span className="text-xs text-[#5B6B82]">
                        {savedModule?.completed
                          ? 'Finished work verified — Reference Solution unlocked above'
                          : 'Meets the requirements to unlock the next lesson'}
                      </span>

                      <button
                        type="submit"
                        className="tactile-press squash-cta min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
                      >
                        Verify Finished work
                      </button>
                    </div>
                  </form>
                )}

                {/* MODE 3: GUIDED FINAL PROJECT PORTFOLIO & MENTOR RUBRIC (Daylight Surface) */}
                {activeModule.mode === 'rubric' && (
                  <form
                    onSubmit={handleEvaluateRubric}
                    className="p-6 sm:p-8 bg-white text-[#0F172A] space-y-5"
                  >
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label htmlFor="capstone-title" className="block text-xs font-bold text-[#0F172A]">
                          Final-project title
                        </label>
                        <input
                          id="capstone-title"
                          type="text"
                          required
                          value={capstoneTitle}
                          onChange={(e) => setCapstoneTitle(e.target.value)}
                          className="w-full rounded-xl bg-[#F8FAFC] border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:border-[#0056D2]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label htmlFor="capstone-summary" className="block text-xs font-bold text-[#0F172A]">
                            {isSqlCapstone
                              ? 'Brief with reconciliation (300–500 words)'
                              : 'Architecture & Implementation Brief (min 20 words covering key concepts)'}
                          </label>
                          {(() => {
                            const words = capstoneSummary.trim().split(/\s+/).filter(Boolean).length;
                            const meetsWords = isSqlCapstone ? words >= 300 && words <= 500 : words >= 20;
                            return (
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-bold tabular-nums ${
                                  meetsWords ? 'text-[#0056D2]' : 'text-[#5B6B82]'
                                }`}
                              >
                                {meetsWords && (
                                  <motion.span
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#F2A900]" />
                                  </motion.span>
                                )}
                                <span>{isSqlCapstone ? `${words}/300–500 words` : `${words}/20+ words`}</span>
                              </span>
                            );
                          })()}
                        </div>
                        <textarea
                          id="capstone-summary"
                          rows={5}
                          required
                          value={capstoneSummary}
                          onChange={(e) => setCapstoneSummary(e.target.value)}
                          placeholder={
                            isSqlCapstone
                              ? 'Cover the retention audit (name C3/C8 and C7), WHERE vs HAVING and the refunded $500, CTE fan-out prevention with the A6 and tie-breaker decisions, and reconcile $2,500 + $450 + $210 = $3,160...'
                              : 'Explain how the pieces from Lessons 1–11 work together, how you handled edge cases, and what the result does...'
                          }
                          className={`w-full rounded-xl bg-[#F8FAFC] border px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#5B6B82] focus:outline-none transition-colors ${
                            capstoneSummary.trim().split(/\s+/).filter(Boolean).length >= 20
                              ? 'border-[#0056D2]/60 focus:border-[#0056D2]'
                              : 'border-slate-300 focus:border-[#0056D2]'
                          }`}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="capstone-url" className="block text-xs font-bold text-[#0F172A]">
                          Repository or Live Case Study URL (Optional)
                        </label>
                        <input
                          id="capstone-url"
                          type="url"
                          value={artifactUrl}
                          onChange={(e) => setArtifactUrl(e.target.value)}
                          placeholder="https://github.com/your-handle/final-project"
                          className="w-full rounded-xl bg-[#F8FAFC] border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#5B6B82] focus:outline-none focus:border-[#0056D2]"
                        />
                      </div>

                      <div className="rounded-xl bg-[#FFFBEB] border border-[#F2A900]/50 p-4 text-xs text-[#92400E]">
                        <p className="font-extrabold">Artefact pack required — brief alone cannot pass.</p>
                        <p className="mt-1">
                          {capstoneRubric?.artefactType}. Use the fictional scenario pack (SAMPLE inputs):{' '}
                          <a className="font-bold underline" href={capstoneRubric?.scenarioPack} download>
                            download scenario pack
                          </a>
                          . Pass = 80/100+ AND at least half marks in each core criterion.{' '}
                          {isSqlCapstone
                            ? 'Your four queries are executed against the seeded capstone tables and scored from the results — there are no scores to enter yourself. The SAMPLE scoresheet on the course page shows the standard.'
                            : 'This is a structured self-check: score yourself honestly against the observable criteria below; the SAMPLE scoresheet on the course page shows the standard. There is no human examiner.'}
                        </p>
                        <ol className="mt-2 list-decimal pl-4 space-y-1">
                          {(capstoneRubric?.submission ?? []).map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ol>
                      </div>
                      {isSqlCapstone ? (
                        <div className="space-y-4">
                          <div className="rounded-xl bg-[#0F172A] text-slate-100 p-4 overflow-x-auto">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#F2A900]">
                              Seeded capstone tables (fictional SAMPLE inputs)
                            </p>
                            <pre className="mt-2 text-[11px] leading-relaxed whitespace-pre">{SQL_CAPSTONE_SCHEMA_SQL}</pre>
                          </div>
                          {SQL_CAPSTONE_QUESTIONS.map((q) => (
                            <div key={q.id} className="space-y-1.5">
                              <label htmlFor={`capstone-${q.id}`} className="block text-xs font-bold text-[#0F172A]">
                                {q.title}
                              </label>
                              <p className="text-[11px] text-[#475569] leading-relaxed">{q.spec}</p>
                              <textarea
                                id={`capstone-${q.id}`}
                                rows={6}
                                value={sqlQueries[q.id]}
                                onChange={(e) =>
                                  setSqlQueries((prev) => ({ ...prev, [q.id]: e.target.value }))
                                }
                                placeholder={`Write your ${q.id.toUpperCase()} query here...`}
                                spellCheck={false}
                                className="w-full rounded-xl bg-[#F8FAFC] border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-[#0F172A] placeholder:text-[#5B6B82] focus:outline-none focus:border-[#0056D2]"
                              />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <label htmlFor="capstone-artefact" className="block text-xs font-bold text-[#0F172A]">
                            Artefact pack (paste text/code/tables, or link above)
                          </label>
                          <textarea
                            id="capstone-artefact"
                            rows={8}
                            value={artefactText}
                            onChange={(e) => setArtefactText(e.target.value)}
                            placeholder="Paste your artefact pack here: queries/code, tables, calculations, templates, evidence..."
                            className="w-full rounded-xl bg-[#F8FAFC] border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#5B6B82] focus:outline-none focus:border-[#0056D2]"
                          />
                        </div>
                      )}
                      {rubricError && (
                        <div role="alert" className="rounded-xl bg-red-50 border border-red-300 p-3.5 text-xs font-semibold text-red-900">{rubricError}</div>
                      )}

                      {/* Included template actions */}
                      <div className="rounded-xl bg-[#EFF6FF]/65 border border-[#0056D2]/20 p-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[#0F172A]">
                            Included Portfolio Accelerator Kit
                          </p>
                          <p className="text-[11px] text-[#475569]">
                            Export your pre-formatted GitHub README or audit criteria before submitting.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                          <button
                            type="button"
                            onClick={() => void handleCopyPreflightChecklist()}
                            data-testid="copy-preflight-checklist-btn"
                            className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#0056D2] text-xs font-bold text-[#0F172A] cursor-pointer whitespace-nowrap"
                          >
                            {checklistCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Checklist Copied</span>
                              </>
                            ) : (
                              <>
                                <ClipboardCheck className="w-3.5 h-3.5 text-[#0056D2]" />
                                <span>Copy pre-submission checklist</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadCapstoneReadme}
                            data-testid="download-capstone-readme-btn"
                            className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#0056D2] text-xs font-bold text-[#0F172A] cursor-pointer whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5 text-[#0056D2]" />
                            <span>Download README (.md)</span>
                          </button>
                        </div>
                      </div>

                      {/* Live Scoring checklist Criteria Table */}
                      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
                          <span>{isSqlCapstone ? 'Published rubric — marked by executing your queries' : 'Published rubric — structured self-check'}</span>
                          <AttentionPulse changeKey={rubricFeedback?.score ?? 'pending'}>
                            <span className="text-[#0056D2] tabular-nums">
                              {rubricFeedback ? (
                                <>
                                  Score: <RollingNumber value={rubricFeedback.score} />/100
                                </>
                              ) : (
                                'Pass: 80/100+ and half marks in each core criterion'
                              )}
                            </span>
                          </AttentionPulse>
                        </div>

                        {(capstoneRubric?.criteria ?? []).map((crit) => {
                          const row = rubricFeedback?.breakdown.find((b) => b.criterion === crit.name);
                          return (
                            <div key={crit.name} className="pt-2 border-t border-slate-200 flex items-start justify-between gap-3 text-xs">
                              <div className="min-w-0">
                                <p className="font-semibold text-[#0F172A]">{crit.name}{crit.core ? ' · core' : ''}</p>
                                <p className="text-[#475569] mt-0.5">Full marks: {crit.fullMarks}</p>
                                <p className="text-[#475569] mt-0.5">Common deductions: {crit.deductions}</p>
                              </div>
                              {isSqlCapstone ? (
                                <span className="shrink-0 font-mono font-bold tabular-nums text-[#0056D2]">
                                  {row ? `${row.earned}/${row.max}` : `${crit.weight} pts`}
                                </span>
                              ) : (
                                <label className="shrink-0 text-right">
                                  <span className="block font-mono font-bold tabular-nums text-[#0056D2]">{row ? `${row.earned}/${row.max}` : `${crit.weight} pts`}</span>
                                  <input
                                    type="number" min={0} max={crit.weight} step={1}
                                    aria-label={`Self-check score for ${crit.name} out of ${crit.weight}`}
                                    value={selfScores[crit.name] ?? ''}
                                    onChange={(e) => setSelfScores((prev) => ({ ...prev, [crit.name]: Number(e.target.value) }))}
                                    className="mt-1 w-20 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm text-[#0F172A]"
                                  />
                                </label>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {isSqlCapstone && rubricFeedback?.checks && (
                        <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2" aria-live="polite">
                          <p className="text-xs font-extrabold text-[#0F172A]">
                            Execution checks — {rubricFeedback.checks.filter((c) => c.passed).length}/
                            {rubricFeedback.checks.length} passed
                          </p>
                          <ul className="space-y-1.5">
                            {rubricFeedback.checks.map((check) => (
                              <li key={`${check.criterion}-${check.label}`} className="flex items-start gap-2 text-xs">
                                {check.passed ? (
                                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                                ) : (
                                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                                )}
                                <span className="min-w-0">
                                  <span className="font-semibold text-[#0F172A]">
                                    {check.label} ({check.points}/{check.maxPoints})
                                  </span>
                                  {!check.passed && (
                                    <span className="block text-[#475569]">{check.detail}</span>
                                  )}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {rubricFeedback && !rubricFeedback.passed && (
                        <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-900">
                          {isSqlCapstone
                          ? `Your capstone scored ${rubricFeedback.score}/100 from the execution checks below.`
                          : `Your self-check scored ${rubricFeedback.score}/100 against the rubric.`}{' '}
                        Pass needs 80/100+ and at least half marks in each core criterion — fix the named
                        deductions and resubmit.
                        </div>
                      )}

                      {rubricFeedback?.passed && (
                        <div className="rounded-xl bg-[#EFF6FF] border border-[#0056D2]/30 p-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 text-xs font-bold text-[#0F172A]">
                            <Award className="w-5 h-5 text-[#F2A900] shrink-0" />
                            <span>
                              {!previewMode && !canMintCert
                                ? `Final project passed (${rubricFeedback.score}/100) — Get the Verified Certificate Pass`
                                : `Final project passed (${rubricFeedback.score}/100) — Certificate Issued`}
                            </span>
                          </div>
                          {!previewMode && !canMintCert ? (
                            <button
                              type="button"
                              onClick={() => onOpenPaywall('certificate')}
                              className="px-4 py-1.5 rounded-full bg-[#F2A900] hover:bg-[#FBBF24] text-[#0F172A] text-xs font-bold cursor-pointer"
                            >
                              Claim Certificate Pass
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={onViewCertificate}
                              className="px-4 py-1.5 rounded-full bg-[#0056D2] text-white text-xs font-bold cursor-pointer"
                            >
                              Open Certificate
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                      <span className="text-xs text-[#5B6B82]">
                        Certificate, skill list &amp; portfolio entry
                      </span>
                      <button
                        type="submit"
                        className="tactile-press squash-cta min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
                      >
                        {isSqlCapstone ? 'Submit for marking' : 'Submit self-check'}
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </section>
        </ScrollReveal>

        {/* Peak-End Lesson 12 Final project Completion Celebration Banner */}
        {activeIndex === course.modules.length - 1 && Boolean(savedModule?.completed) && (
          <motion.section
            aria-label="Project-Based Course Completion Celebration"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: AWSMD_EASE }}
            className="rounded-2xl bg-gradient-to-br from-[#EFF6FF] via-white to-[#FEFCE8] border-2 border-[#0056D2]/30 p-6 sm:p-7 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0056D2]">
                  <Award className="w-4 h-4 text-[#F2A900]" />
                  <span>
                    Final project complete · <RollingNumber value={completedCount} />/{course.modules.length} Lessons (
                    <RollingNumber value={progressPct} suffix="%" />)
                  </span>
                </p>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                  You graduated from {course.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] max-w-2xl leading-relaxed">
                  Your final project, skill transcript, and portfolio artifact are saved. Download your verified certificate or share your certificate ID so anyone can check it.
                </p>
              </div>

              {(savedModule?.rubricSubmission?.score ?? certificate?.rubricScore) !== undefined && (
                <div className="rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-right shrink-0">
                  <p className="text-[11px] font-semibold text-[#5B6B82]">Score</p>
                  <p className="text-xl font-extrabold text-[#0056D2] tabular-nums">
                    <RollingNumber
                      value={savedModule?.rubricSubmission?.score ?? certificate?.rubricScore ?? 0}
                      animateOnMount
                      fromValue={Math.max(0, (savedModule?.rubricSubmission?.score ?? certificate?.rubricScore ?? 80) - 18)}
                    />
                    /100
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-200/80">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#334155]">
                {(COURSE_SKILLS_VERIFIED[course.id] ?? course.outcomes)
                  .slice(0, 4)
                  .map((skill, idx, arr) => (
                    <React.Fragment key={skill}>
                      <span>{skill}</span>
                      {idx < arr.length - 1 && (
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadCapstoneReadme}
                  className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-slate-300 bg-white hover:border-[#0056D2] text-[#0F172A] text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4 text-[#0056D2]" />
                  <span>Case Study (.md)</span>
                </button>

                {!previewMode && !canMintCert ? (
                  <button
                    type="button"
                    onClick={() => onOpenPaywall('certificate')}
                    className="tactile-press squash-cta inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer shadow-sm"
                  >
                    <Award className="w-4 h-4" />
                    <span>Claim Verified Certificate Pass</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onViewCertificate}
                    className="tactile-press squash-cta inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer shadow-sm"
                  >
                    <Award className="w-4 h-4" />
                    <span>Open Verified Certificate</span>
                  </button>
                )}
              </div>
            </div>
          </motion.section>
        )}

        {/* STAGE 3: BOTTOM LESSON NAVIGATION (After Reading + Practice) */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-2.5">
          {lockedNavHint && (
            <p className="text-xs font-semibold text-[#0F172A] bg-[#FEF3C7] border border-[#F2A900]/45 rounded-lg px-3 py-1.5">
              {lockedNavHint}
            </p>
          )}
          <div className="flex flex-col min-[480px]:flex-row flex-wrap items-stretch min-[480px]:items-center justify-between gap-2.5 min-[480px]:gap-3">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={onPrevious}
              title="Previous Lesson (Left Arrow)"
              className="tactile-press inline-flex flex-1 sm:flex-none items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-full border border-slate-300 hover:border-[#0056D2] text-xs font-bold text-[#0F172A] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <kbd className="hidden sm:inline-block rounded bg-slate-100 border border-slate-300 px-1.5 py-0.5 font-mono text-[10px] text-[#0F172A]">
                ←
              </kbd>
              <span>Previous Lesson</span>
            </button>

            {activeIndex < course.modules.length - 1 &&
              (previewMode ? (
                <button
                  type="button"
                  onClick={onSignUpToSave}
                  className="tactile-press inline-flex flex-1 sm:flex-none items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <span>Save &amp; Unlock Lesson 02</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : nextPaywallLocked ? (
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <span className="text-[11px] font-medium text-[#475569]">
                    Your draft work is saved · Try Lessons 04–12 free for 7 days
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenPaywall('lessons', course.modules[activeIndex + 1]?.number)
                    }
                    data-testid="unlock-paid-lessons-btn"
                    className="tactile-press squash-cta inline-flex flex-1 sm:flex-none items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer whitespace-nowrap shadow-sm"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Unlock Lessons 04–12</span>
                  </button>
                </div>
              ) : savedModule?.completed && !savedModule?.quizPassed ? (
                <button
                  type="button"
                  onClick={() => {
                    setStudyTab('quiz');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="tactile-press inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Pass Concept Quiz to Unlock Next</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!nextUnlocked}
                  onClick={onNext}
                  title="Next Lesson (Right Arrow)"
                  className="tactile-press inline-flex flex-1 sm:flex-none items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shadow-sm"
                >
                  <span>Next Lesson</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                  <kbd className="hidden sm:inline-block rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] text-white">
                    →
                  </kbd>
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* Mobile Sticky 56px Thumb-Zone Workspace Action Bar (Fitts's Law) */}
      <div
        aria-label="Quick workspace actions"
        className="mobile-action-bar md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 flex items-center justify-between gap-2 shadow-[0_-6px_20px_rgba(15,23,42,0.08)]"
      >
        {activeModule.mode === 'sandbox' ? (
          <button
            type="button"
            disabled={isRunningSandbox}
            onClick={() => {
              handleJumpToPractice();
              void handleRunSandbox();
            }}
            className="tactile-press flex-1 min-w-0 min-h-[44px] px-2 rounded-full border border-slate-300 bg-white text-[#0F172A] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            <Play className="w-3.5 h-3.5 fill-current text-[#0056D2]" />
            <span className="truncate">{isRunningSandbox ? 'Verifying...' : 'Run practice'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleJumpToPractice}
            className="tactile-press flex-1 min-w-0 min-h-[44px] px-2 rounded-full border border-slate-300 bg-white text-[#0F172A] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5 text-[#0056D2]" />
            <span>Practice</span>
          </button>
        )}

        {activeIndex === course.modules.length - 1 ? (
          certificate || (savedModule?.completed && canMintCert) ? (
            <button
              type="button"
              onClick={onViewCertificate}
              className="tactile-press flex-1 min-w-0 min-h-[44px] px-2 rounded-full bg-[#0056D2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Certificate</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleJumpToPractice}
              className="tactile-press flex-1 min-w-0 min-h-[44px] px-2 rounded-full bg-[#0056D2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>Submit Final project</span>
            </button>
          )
        ) : previewMode ? (
          <button
            type="button"
            onClick={onSignUpToSave}
            className="tactile-press flex-1 min-w-0 min-h-[44px] px-2 rounded-full bg-[#0056D2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span>Unlock Lesson 02</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : nextPaywallLocked ? (
          <button
            type="button"
            onClick={() =>
              onOpenPaywall('lessons', course.modules[activeIndex + 1]?.number)
            }
            className="tactile-press flex-1 min-w-0 min-h-[44px] px-2 rounded-full bg-[#0056D2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Unlock 04–12</span>
          </button>
        ) : nextUnlocked ? (
          <button
            type="button"
            onClick={onNext}
            className="tactile-press flex-1 min-w-0 min-h-[44px] px-2 rounded-full bg-[#0056D2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span>Next Lesson</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setStudyTab('quiz');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="tactile-press flex-1 min-w-0 min-h-[44px] px-2 rounded-full bg-[#0056D2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{savedModule?.quizPassed ? 'Complete Practice' : 'Take Quiz'}</span>
          </button>
        )}
      </div>

      {/* Keyboard Shortcuts Reference Modal */}
      <AnimatePresence>
        {shortcutsModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            ref={shortcutsDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Workspace Keyboard Shortcuts"
            data-testid="keyboard-shortcuts-modal"
            onClick={() => setShortcutsModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: AWSMD_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-[#0F172A]"
            >
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-[#F8FAFC]">
                <div className="flex items-center gap-2">
                  <Keyboard className="w-4 h-4 text-[#0056D2]" />
                  <h3 className="text-sm font-extrabold text-[#0F172A]">
                    Workspace Keyboard Shortcuts
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShortcutsModalOpen(false)}
                  aria-label="Close keyboard shortcuts"
                  className="w-8 h-8 rounded-lg text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-2.5 text-xs">
                {[
                  { keys: 'Shift+Enter / Ctrl+Enter', action: 'Run & verify practice workspace checks' },
                  { keys: 'Alt + S', action: 'Toggle isolated Scratchpad' },
                  { keys: 'Alt + H', action: 'Reveal next progressive hint' },
                  { keys: 'Ctrl + Shift + R', action: 'Reset starter code' },
                  { keys: '← / →', action: 'Previous or next unlocked lesson' },
                  { keys: '? or Ctrl + K', action: 'Toggle this shortcuts guide' },
                  { keys: 'Esc', action: 'Close dialog or achievement card' },
                ].map((row) => (
                  <div
                    key={row.keys}
                    className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 last:border-b-0"
                  >
                    <span className="text-[#475569] font-medium">{row.action}</span>
                    <kbd className="rounded-md bg-[#F8FAFC] border border-slate-300 px-2 py-1 font-mono text-[11px] font-bold text-[#0F172A] whitespace-nowrap shrink-0">
                      {row.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CoursePlayer({
  course,
  enrollment,
  certificate,
  learnerName,
  studyStreak,
  qaPosts,
  previewMode = false,
  initialLessonIndex,
  entitlementGrants,
  userId,
  onSignUpToSave,
  onExit,
  onUpdateModuleProgress,
  onRecordStudyActivity,
  onAddQaPost,
  onUpvoteQaPost,
  onIssueCertificate,
  onViewCertificate,
  onEntitlementGranted,
}: CoursePlayerProps) {
  const shouldReduceMotion = useSafeReducedMotion();
  const hasFullCourseAccess = useMemo(() => {
    if (previewMode) return false;
    if (entitlementGrants === undefined) return true;
    return hasCourseFullAccess(entitlementGrants, course.id, course.track);
  }, [previewMode, entitlementGrants, course.id, course.track]);

  const canMintCert = useMemo(() => {
    if (previewMode) return false;
    if (entitlementGrants === undefined) return true;
    return canMintCourseCertificate(entitlementGrants, course.id, course.track);
  }, [previewMode, entitlementGrants, course.id, course.track]);

  const [activeIndex, setActiveIndex] = useState<number>(() => {
    const raw = Math.min(
      initialLessonIndex ?? enrollment.currentModuleIndex ?? 0,
      course.modules.length - 1
    );
    if (!previewMode && !hasFullCourseAccess && raw >= FREE_SIGNED_IN_LESSON_COUNT) {
      return FREE_SIGNED_IN_LESSON_COUNT - 1;
    }
    return raw;
  });
  const [openedPhases, setOpenedPhases] = useState<Record<number, boolean>>(() => {
    const initialIdx = Math.min(initialLessonIndex ?? enrollment.currentModuleIndex ?? 0, course.modules.length - 1);
    const activePhase = Math.min(2, Math.floor(initialIdx / 4));
    return {
      0: activePhase === 0,
      1: activePhase === 1,
      2: activePhase === 2,
    };
  });
  const selectLessonIndex = (nextIdx: number) => {
    setActiveIndex(nextIdx);
    const nextPhase = Math.min(2, Math.floor(nextIdx / 4));
    setOpenedPhases((prev) => (prev[nextPhase] ? prev : { ...prev, [nextPhase]: true }));
    setSidebarOpen(false);
  };
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const drawerRef = useRef<HTMLElement | null>(null);
  useDialogFocus(drawerRef, sidebarOpen);
  const [achievement, setAchievement] = useState<AchievementEvent | null>(null);
  // APEX-12: once a guest dismisses the save-progress prompt, do not show
  // that prompt again in the same browser session (celebrations still show).
  const [savePromptDismissed, setSavePromptDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return (
        window.sessionStorage.getItem(
          `apex_save_prompt_dismissed_${course.id}`
        ) === '1'
      );
    } catch {
      return false;
    }
  });
  const dismissAchievement = () => {
    if (previewMode && achievement && !savePromptDismissed) {
      trackEvent('save_prompt_dismissed', { courseId: course.id });
    }
    if (previewMode) {
      setSavePromptDismissed(true);
      try {
        window.sessionStorage.setItem(
          `apex_save_prompt_dismissed_${course.id}`,
          '1'
        );
      } catch {
        // Ignore storage errors; state still suppresses it this mount.
      }
    }
    setAchievement(null);
  };
  const [paywallState, setPaywallState] = useState<{
    reason: 'lessons' | 'certificate';
    lockedLessonNumber?: string;
  } | null>(null);
  const onboardingSeen = useSyncExternalStore(
    subscribeOnboardingSeen,
    getOnboardingSeenSnapshot,
    getOnboardingSeenServerSnapshot
  );
  const [manualGuideOpen, setManualGuideOpen] = useState(false);
  const showOnboardingGuide = !onboardingSeen || manualGuideOpen;

  const handleDismissOnboarding = () => {
    setManualGuideOpen(false);
    markOnboardingSeen();
  };

  useEffect(() => {
    if (!sidebarOpen) return;
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [sidebarOpen]);

  useEffect(() => {
    if (!achievement) return;
    // APEX-31: when the card carries the guest save-progress prompt it
    // must not auto-dismiss — it stays until Create account / Not now /
    // close. Celebration-only cards keep the 6s auto-dismiss.
    const hasSavePrompt = previewMode && !savePromptDismissed;
    if (hasSavePrompt) {
      trackEvent(
        'save_prompt_shown',
        { courseId: course.id },
        `save_prompt_shown_${course.id}`
      );
    }
    const timer = hasSavePrompt
      ? null
      : window.setTimeout(() => {
          setAchievement(null);
        }, 6000);
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissAchievement();
    };
    window.addEventListener('keydown', onEscape);
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      window.removeEventListener('keydown', onEscape);
    };
    // dismissAchievement is stable enough for this effect's lifetime;
    // re-running on its identity would restart the celebration timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [achievement, previewMode, savePromptDismissed, course.id]);

  const handleMilestoneAchieved = (event: Omit<AchievementEvent, 'id'>) => {
    setAchievement({ ...event, id: Date.now() });

    if (typeof window === 'undefined') return;
    try {
      if (event.kind === 'capstone' || event.isCapstone) {
        confetti({
          particleCount: 85,
          angle: 60,
          spread: 70,
          origin: { x: 0.12, y: 0.65 },
          colors: BRAND_CONFETTI_COLORS,
          ticks: 240,
          zIndex: 9999,
          disableForReducedMotion: true,
        });
        confetti({
          particleCount: 85,
          angle: 120,
          spread: 70,
          origin: { x: 0.88, y: 0.65 },
          colors: BRAND_CONFETTI_COLORS,
          ticks: 240,
          zIndex: 9999,
          disableForReducedMotion: true,
        });
      } else if (event.kind === 'lesson') {
        confetti({
          particleCount: 65,
          angle: 65,
          spread: 65,
          origin: { x: 0.25, y: 0.6 },
          colors: BRAND_CONFETTI_COLORS,
          ticks: 200,
          zIndex: 9999,
          disableForReducedMotion: true,
        });
        confetti({
          particleCount: 65,
          angle: 115,
          spread: 65,
          origin: { x: 0.75, y: 0.6 },
          colors: BRAND_CONFETTI_COLORS,
          ticks: 200,
          zIndex: 9999,
          disableForReducedMotion: true,
        });
      } else if (event.kind === 'quiz') {
        confetti({
          particleCount: 60,
          spread: 70,
          shapes: ['star', 'circle'],
          origin: { x: 0.35, y: 0.55 },
          colors: BRAND_CONFETTI_COLORS,
          ticks: 180,
          zIndex: 9999,
          disableForReducedMotion: true,
        });
      } else {
        confetti({
          particleCount: 48,
          spread: 58,
          origin: { x: 0.72, y: 0.52 },
          colors: BRAND_CONFETTI_COLORS,
          ticks: 160,
          zIndex: 9999,
          disableForReducedMotion: true,
        });
      }
    } catch {
      // Ignore canvas-confetti errors in headless environments without 2D canvas
    }
  };

  const activeModule = course.modules[activeIndex];
  const completedCount = useMemo(
    () => course.modules.filter((m) => enrollment.modules[m.id]?.completed).length,
    [course.modules, enrollment.modules]
  );

  const remainingMinutes = useMemo(
    () =>
      course.modules
        .filter((m) => !enrollment.modules[m.id]?.completed)
        .reduce((sum, m) => sum + m.durationMinutes, 0),
    [course.modules, enrollment.modules]
  );

  const remainingFormatted =
    remainingMinutes === 0
      ? 'Course Complete'
      : remainingMinutes >= 60
        ? `${Math.floor(remainingMinutes / 60)}h ${remainingMinutes % 60}m left`
        : `${remainingMinutes}m left`;

  const progressPct = Math.round((completedCount / course.modules.length) * 100);

  const momentumHeadline =
    completedCount === course.modules.length
      ? 'Course Mastered — 100%'
      : completedCount === course.modules.length - 1
        ? 'Final Step: Final project'
        : completedCount === 0
          ? 'Start Phase 1 Momentum'
          : completedCount < 4
            ? `${4 - completedCount} lesson${4 - completedCount === 1 ? '' : 's'} to Phase 2`
            : completedCount < 8
              ? `${8 - completedCount} lesson${8 - completedCount === 1 ? '' : 's'} to Final project`
              : `${course.modules.length - completedCount} lesson${course.modules.length - completedCount === 1 ? '' : 's'} to Graduate`;

  const isPaidLocked = (idx: number): boolean =>
    !previewMode && idx >= FREE_SIGNED_IN_LESSON_COUNT && !hasFullCourseAccess;

  const isModuleUnlocked = (idx: number): boolean => {
    if (previewMode) return idx === 0;
    if (isPaidLocked(idx)) return false;
    if (idx === 0) return true;
    const prevMod = course.modules[idx - 1];
    const prevRecord = enrollment.modules[prevMod.id];
    return Boolean(prevRecord?.completed && prevRecord?.quizPassed);
  };

  const phaseGroups = [
    {
      phaseIndex: 0,
      title: 'Phase 1 · Foundations',
      rangeLabel: '01–04',
      items: course.modules.slice(0, 4).map((mod, offset) => ({ mod, idx: offset })),
    },
    {
      phaseIndex: 1,
      title: 'Phase 2 · Core Systems',
      rangeLabel: '05–08',
      items: course.modules.slice(4, 8).map((mod, offset) => ({ mod, idx: offset + 4 })),
    },
    {
      phaseIndex: 2,
      title: 'Phase 3 · Final project',
      rangeLabel: '09–12',
      items: course.modules.slice(8).map((mod, offset) => ({ mod, idx: offset + 8 })),
    },
  ].filter((phase) => phase.items.length > 0);

  const ringRadius = 15;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - progressPct / 100);

  const momentumCard = (
    <div className="rounded-xl bg-[#EFF6FF] border border-[#0056D2]/20 p-3 flex items-center gap-3">
      <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 36 36" className="w-10 h-10 -rotate-90" aria-hidden="true">
          <circle
            cx="18"
            cy="18"
            r={ringRadius}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="3.5"
          />
          <motion.circle
            cx="18"
            cy="18"
            r={ringRadius}
            fill="none"
            stroke="#0056D2"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            initial={false}
            animate={{ strokeDashoffset: ringDashOffset }}
            transition={{ duration: 0.45, ease: AWSMD_EASE }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-extrabold text-[#0F172A] tabular-nums">
          {progressPct}%
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-extrabold text-[#0056D2] flex items-center gap-1 truncate">
          <Target className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{momentumHeadline}</span>
        </p>
        <p className="text-[11px] font-medium text-[#475569] tabular-nums mt-0.5">
          {completedCount} of {course.modules.length} lessons · {remainingFormatted}
        </p>
      </div>
    </div>
  );

  const roadmapItems = (
    <div className="space-y-2.5">
      {phaseGroups.map((phase) => {
        const phaseDone = phase.items.filter(
          ({ mod }) => enrollment.modules[mod.id]?.completed
        ).length;
        const containsActive = phase.items.some(({ idx }) => idx === activeIndex);
        const isPhaseOpen = Boolean(openedPhases[phase.phaseIndex]) || containsActive;

        return (
          <div
            key={phase.title}
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] overflow-hidden"
          >
            <button
              type="button"
              onClick={() =>
                setOpenedPhases((prev) => ({
                  ...prev,
                  [phase.phaseIndex]: !isPhaseOpen,
                }))
              }
              aria-expanded={isPhaseOpen}
              className="w-full min-h-[44px] px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-100/80 transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0056D2] truncate">
                  {phase.title}
                </p>
                <p className="text-[11px] font-medium text-[#5B6B82] tabular-nums mt-0.5">
                  Lessons {phase.rangeLabel} · {phaseDone}/{phase.items.length} done
                </p>
              </div>
              <motion.span
                animate={{ rotate: isPhaseOpen ? 180 : 0 }}
                transition={SPRING_CRITICALLY_DAMPED}
                className="text-[#475569] shrink-0"
              >
                <ChevronDown className="w-4 h-4" />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {isPhaseOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: AWSMD_EASE }}
                  className="overflow-hidden border-t border-slate-200 bg-white p-2 space-y-1.5"
                >
                  {phase.items.map(({ mod, idx }, rowIdx) => {
                    const paidLocked = isPaidLocked(idx);
                    const unlocked = isModuleUnlocked(idx);
                    const completed = Boolean(enrollment.modules[mod.id]?.completed);
                    const active = idx === activeIndex;

                    return (
                      <motion.button
                        key={mod.id}
                        type="button"
                        initial={shouldReduceMotion ? false : { opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { delay: Math.min(rowIdx, 5) * 0.03, duration: 0.16, ease: AWSMD_EASE }
                        }
                        onClick={() => {
                          if (unlocked) {
                            selectLessonIndex(idx);
                          } else if (previewMode && onSignUpToSave) {
                            onSignUpToSave();
                          } else if (paidLocked) {
                            setPaywallState({
                              reason: 'lessons',
                              lockedLessonNumber: mod.number,
                            });
                          }
                        }}
                        aria-disabled={!unlocked && !previewMode && !paidLocked}
                        className={`tactile-press w-full min-h-[44px] text-left p-2.5 rounded-xl border flex items-start gap-2.5 ${
                          active
                            ? 'bg-[#EFF6FF] border-[#0056D2] text-[#0F172A] shadow-xs'
                            : unlocked
                              ? 'bg-[#F8FAFC] hover:bg-white border-slate-200 text-[#0F172A] hover:border-[#0056D2]/40 cursor-pointer'
                              : previewMode || paidLocked
                                ? 'bg-slate-50 border-slate-200 text-[#5B6B82] hover:border-[#F2A900]/75 cursor-pointer'
                                : 'bg-slate-50/70 border-slate-200/70 text-[#94A3B8] cursor-not-allowed'
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {completed ? (
                            <motion.span
                              initial={{ scale: 0.5, rotate: -14 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={SPRING_CRITICALLY_DAMPED}
                              className="inline-block"
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#F2A900]" />
                            </motion.span>
                          ) : unlocked ? (
                            <span
                              className={`w-4 h-4 rounded-full border-2 inline-block ${
                                active
                                  ? 'border-[#0056D2] bg-[#0056D2]/15'
                                  : 'border-[#0056D2]/60'
                              }`}
                            />
                          ) : (
                            <Lock
                              className={`w-4 h-4 ${
                                paidLocked ? 'text-[#F2A900]' : 'text-slate-400'
                              }`}
                            />
                          )}
                        </span>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[11px] font-medium text-[#5B6B82]">
                            <span className="font-mono tabular-nums">
                              Lesson {mod.number}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{mod.durationMinutes}m</span>
                          </div>
                          <p className="mt-0.5 text-xs font-bold leading-snug text-[#0F172A]">
                            {mod.title}
                          </p>
                          {!unlocked && (
                            <p
                              className={`mt-0.5 text-[10px] font-medium ${
                                paidLocked ? 'text-[#B45309]' : 'text-[#5B6B82]'
                              }`}
                            >
                              {previewMode
                                ? 'Create free account to unlock'
                                : paidLocked
                                  ? 'Apex Plus · 7-Day Free Trial'
                                  : idx > 0 &&
                                      enrollment.modules[course.modules[idx - 1].id]
                                        ?.completed
                                    ? `Pass Lesson ${course.modules[idx - 1]?.number} Quiz to unlock`
                                    : `Complete Lesson ${course.modules[idx - 1]?.number} to unlock`}
                            </p>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col relative overflow-x-clip">
      {/* Lesson, Quiz & Code Achievement Celebration Card (Peak-End + Goal-Gradient) */}
      <AnimatePresence>
        {achievement && (
          <div
            className="fixed inset-x-0 top-20 z-50 flex flex-col items-center pointer-events-none px-4"
            aria-live="polite"
          >
            <motion.div
              key={`toast-${achievement.id}`}
              initial={{ opacity: 0, y: -24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.95 }}
              transition={SPRING_MOMENTUM}
              className="pointer-events-auto w-full max-w-lg rounded-2xl bg-white border-2 border-[#0056D2]/40 shadow-2xl p-4 sm:p-5 text-[#0F172A]"
              role="status"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <motion.div
                    initial={{ scale: 0.45, rotate: -22 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={SPRING_EXAGGERATION}
                    className="w-11 h-11 rounded-xl bg-[#F2A900] text-[#0F172A] flex items-center justify-center shrink-0"
                  >
                    {achievement.kind === 'capstone' ? (
                      <Award className="w-6 h-6" />
                    ) : achievement.kind === 'quiz' || achievement.kind === 'code' ? (
                      <Sparkles className="w-6 h-6" />
                    ) : (
                      <Trophy className="w-6 h-6" />
                    )}
                  </motion.div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0056D2]">
                      {achievement.kind === 'capstone'
                        ? 'Course Complete · Final project passed'
                        : achievement.kind === 'quiz'
                          ? 'Quiz Passed!'
                          : achievement.kind === 'code'
                            ? 'Challenge Passed!'
                            : 'Lesson Complete!'}
                    </p>
                    <h2 className="mt-0.5 text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug">
                      {achievement.kind === 'quiz'
                        ? `Lesson ${achievement.milestoneNumber} Quiz Mastered`
                        : achievement.kind === 'code'
                          ? `Lesson ${achievement.milestoneNumber} Checks Verified`
                          : `Lesson ${achievement.milestoneNumber} Completed`}
                    </h2>
                    <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                      {achievement.subtitle ?? achievement.milestoneTitle}
                      {achievement.rubricScore !== undefined && (
                        <span className="font-bold text-[#0056D2] tabular-nums">
                          {' '}
                          · Scoring checklist <RollingNumber value={achievement.rubricScore} />/100
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={dismissAchievement}
                  className="tactile-press w-9 h-9 rounded-lg text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Dismiss achievement notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Goal-Gradient Momentum Summary inside Celebration Card */}
              <div className="mt-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 flex items-center justify-between gap-3 text-[11px]">
                <span className="font-semibold text-[#334155] tabular-nums">
                  Progress:{' '}
                  <strong className="text-[#0056D2]">
                    <RollingNumber value={progressPct} suffix="%" />
                  </strong>{' '}
                  (<RollingNumber value={completedCount} />/{course.modules.length}) · {momentumHeadline}
                </span>
                {studyStreak.currentStreak > 0 && (
                  <span className="inline-flex items-center gap-1 font-bold text-[#0F172A] shrink-0 tabular-nums">
                    <Flame className="w-3.5 h-3.5 text-[#F2A900]" />
                    <span>
                      <RollingNumber value={studyStreak.currentStreak} suffix="d" />
                    </span>
                  </span>
                )}
              </div>

              {(achievement.isCapstone ||
                achievement.nextIndex !== undefined ||
                (previewMode && !savePromptDismissed)) && (
                <div className="mt-3.5 pt-3 border-t border-slate-200 flex flex-col">
                  {previewMode && !savePromptDismissed ? (
                    <div data-testid="save-progress-prompt" className="w-full">
                      <p className="text-xs text-[#475569] leading-relaxed">
                        Your Lesson 1 work is saved in{' '}
                        <strong className="text-[#0F172A]">this browser only</strong> for
                        now. Create a free account to move it into your account and unlock
                        Lessons 2–3 free.
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2.5">
                        <button
                          type="button"
                          onClick={dismissAchievement}
                          className="tactile-press inline-flex items-center min-h-[44px] px-4 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-[#334155] text-xs font-bold cursor-pointer"
                        >
                          Not now — keep exploring
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            trackEvent('save_prompt_clicked', {
                              courseId: course.id,
                            });
                            setAchievement(null);
                            onSignUpToSave?.();
                          }}
                          className="tactile-press squash-cta inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer"
                        >
                          <span>Create free account to save</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : achievement.isCapstone ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAchievement(null);
                        onViewCertificate();
                      }}
                      className="tactile-press squash-cta inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer self-end"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>View Verified Certificate</span>
                    </button>
                  ) : achievement.nextIndex !== undefined ? (
                    isPaidLocked(achievement.nextIndex) ? (
                      <button
                        type="button"
                        onClick={() => {
                          const nextNum = course.modules[achievement.nextIndex!]?.number;
                          setAchievement(null);
                          setPaywallState({ reason: 'lessons', lockedLessonNumber: nextNum });
                        }}
                        className="tactile-press squash-cta inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer self-end"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Unlock Lessons 04–12</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const nextIdx = achievement.nextIndex;
                          setAchievement(null);
                          if (nextIdx !== undefined) selectLessonIndex(nextIdx);
                        }}
                        className="tactile-press squash-cta inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer self-end"
                      >
                        <span>
                          Continue to Lesson {course.modules[achievement.nextIndex]?.number}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )
                  ) : null}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Frosted Daylight Classroom Header */}
      <div className="sticky top-16 md:top-[72px] z-30 glass-daylight border-b border-slate-200 px-4 sm:px-6 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex items-center gap-3 min-w-0 flex-1 lg:flex-none">
          <button
            type="button"
            onClick={onExit}
            className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-[#334155] hover:text-[#0F172A] shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Back to courses</span>
            <span className="md:hidden">Catalog</span>
          </button>

          <div className="min-w-0 pl-1">
            <p className="text-[11px] font-bold text-[#0056D2] truncate">
              {course.track}
            </p>
            <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A] truncate">
              {course.title}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0 w-full lg:w-auto lg:flex-1 justify-start lg:justify-end">
          <div className="hidden xl:flex items-center gap-4 text-xs text-[#475569]">
            <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
              <Flame className="w-4 h-4 text-[#F2A900]" />
              <span>
                <RollingNumber value={studyStreak.currentStreak} suffix="-Day Streak" />
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
              <Clock className="w-4 h-4 text-[#0056D2]" />
              <span>{remainingFormatted}</span>
            </span>
          </div>

          <AttentionPulse changeKey={completedCount}>
            <div className="hidden xl:flex items-center gap-2.5 px-1">
              <div className="relative w-8 h-8 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 36 36" className="w-8 h-8 -rotate-90" aria-hidden="true">
                  <circle
                    cx="18"
                    cy="18"
                    r={ringRadius}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="3.5"
                  />
                  <motion.circle
                    cx="18"
                    cy="18"
                    r={ringRadius}
                    fill="none"
                    stroke="#0056D2"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={false}
                    animate={{ strokeDashoffset: ringDashOffset }}
                    transition={{ duration: 0.45, ease: AWSMD_EASE }}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-extrabold text-[#0F172A] tabular-nums">
                  <RollingNumber value={progressPct} suffix="%" />
                </span>
              </div>
              <div className="leading-tight">
                <span className="block text-xs font-bold tabular-nums text-[#0F172A]">
                  <RollingNumber value={completedCount} />/{course.modules.length} Lessons
                </span>
                <span className="block text-[10px] font-semibold text-[#0056D2]">
                  {momentumHeadline}
                </span>
              </div>
            </div>
          </AttentionPulse>

          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-expanded={sidebarOpen}
            aria-controls="course-module-sidebar"
            aria-label={`Modules ${completedCount}/${course.modules.length} — open module roadmap (${completedCount} of ${course.modules.length} completed)`}
            data-testid="toggle-module-sidebar"
            className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#0056D2] text-xs font-semibold text-[#334155] hover:text-[#0F172A] shrink-0 cursor-pointer whitespace-nowrap"
          >
            <PanelLeftOpen className="w-4 h-4 text-[#0056D2]" />
            <span>
              Modules{' '}
              <span className="text-[#0056D2] tabular-nums">
                {completedCount}/{course.modules.length}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setManualGuideOpen(true)}
            data-testid="open-workspace-guide-btn"
            aria-label="Guide — open workspace guide"
            className="tactile-press hidden min-[480px]:inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#0056D2] text-xs font-semibold text-[#334155] hover:text-[#0056D2] shrink-0 cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#0056D2]" />
            <span>Guide</span>
          </button>

          {previewMode && onSignUpToSave ? (
            <button
              type="button"
              onClick={onSignUpToSave}
              className="tactile-press inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-0 max-[480px]:flex-1 px-3 sm:px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer shadow-sm whitespace-nowrap"
            >
              <span className="min-[480px]:hidden">Create free account</span>
              <span className="hidden min-[480px]:inline">Create Free Account to Save</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            certificate && (
              <button
                type="button"
                onClick={onViewCertificate}
                className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#F2A900] hover:bg-[#FBBF24] text-[#0F172A] text-xs font-bold transition-colors cursor-pointer shadow-sm whitespace-nowrap"
              >
                <Award className="w-3.5 h-3.5" />
                <span>View Certificate</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Free Preview or Free-Tier Account Banner */}
      {previewMode ? (
        <div className="bg-[#EFF6FF] border-b border-[#0056D2]/20 px-4 sm:px-6 py-2.5">
          <div className="max-w-[1520px] mx-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
            <p className="text-[#334155] font-medium flex-1 min-w-[220px]">
              <strong className="text-[#0056D2]">Lesson 1 free preview:</strong>{' '}
              Read the guide, try the practice workspace below, and answer the quiz — no sign-up needed. Your work is saved in this browser only until you create a free account, which moves it into your account and unlocks Lessons 2–3 free. Lessons 4–12 are paid.
            </p>
            {onSignUpToSave && (
              <button
                type="button"
                onClick={onSignUpToSave}
                className="tactile-press inline-flex items-center min-h-[44px] font-bold text-[#0056D2] hover:underline whitespace-nowrap cursor-pointer"
              >
                Create Free Account →
              </button>
            )}
          </div>
        </div>
      ) : !hasFullCourseAccess ? (
        <div className="bg-[#EFF6FF] border-b border-[#0056D2]/20 px-4 sm:px-6 py-2.5">
          <div className="max-w-[1520px] mx-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
            <p className="text-[#334155] font-medium flex-1 min-w-[220px]">
              <strong className="text-[#0056D2]">Free lessons:</strong> Lesson 1 needs no sign-up and Lessons 2–3 are free with your account.{' '}
              Lessons 4–12 and verified certificates are paid — start a 7-day Apex Plus free trial to unlock them.
            </p>
            <button
              type="button"
              onClick={() => setPaywallState({ reason: 'lessons', lockedLessonNumber: '04' })}
              data-testid="banner-upgrade-btn"
              className="tactile-press inline-flex items-center min-h-[44px] font-bold text-[#0056D2] hover:underline whitespace-nowrap cursor-pointer"
            >
              Start 7-Day Free Trial →
            </button>
          </div>
        </div>
      ) : null}

      {/* Slide-Over Module Roadmap Drawer with Subtle Backdrop Blur & Horizontal Fling Dismissal */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              key="module-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0.1 : 0.2, ease: AWSMD_EASE }}
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 bg-slate-900/25 backdrop-blur-xs"
            />

            <motion.aside
              key="module-drawer-panel"
              ref={drawerRef}
              tabIndex={-1}
              id="course-module-sidebar"
              role="dialog"
              aria-modal="true"
              aria-label="Course Module Roadmap"
              drag={shouldReduceMotion ? false : 'x'}
              dragConstraints={{ left: -340, right: 0 }}
              dragElastic={{ left: 0.08, right: 0.16 }}
              onDragEnd={(_, info) => {
                if (info.offset.x < -72 || info.velocity.x < -360) {
                  setSidebarOpen(false);
                }
              }}
              initial={shouldReduceMotion ? { opacity: 0 } : { x: '-100%' }}
              animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: '-100%' }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.12 }
                  : { type: 'spring', stiffness: 360, damping: 34, mass: 0.85 }
              }
              className="relative z-10 w-[336px] max-w-[88vw] h-full bg-white border-r border-slate-200 shadow-[18px_0_48px_rgba(15,23,42,0.16)] flex flex-col overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC] flex items-center justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#0056D2]">
                    Course Roadmap
                  </p>
                  <p className="text-xs font-extrabold text-[#0F172A] tabular-nums">
                    3 Phases · {course.modules.length} Lessons
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="tactile-press min-w-[44px] min-h-[44px] p-2 rounded-xl bg-white border border-slate-200 text-[#475569] hover:text-[#0F172A] hover:border-[#0056D2] flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Close module menu"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {momentumCard}
                {roadmapItems}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Layout: Full-Width Vertical Lesson-to-Sandbox Flow */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col">
        <ModuleWorkspace
          key={activeModule.id}
          course={course}
          activeIndex={activeIndex}
          activeModule={activeModule}
          savedModule={enrollment.modules[activeModule.id]}
          certificate={certificate}
          learnerName={learnerName}
          moduleQaPosts={qaPosts[activeModule.id] ?? []}
          nextUnlocked={
            activeIndex < course.modules.length - 1 &&
            isModuleUnlocked(activeIndex + 1)
          }
          nextPaywallLocked={
            activeIndex < course.modules.length - 1 &&
            isPaidLocked(activeIndex + 1)
          }
          canMintCert={canMintCert}
          completedCount={completedCount}
          progressPct={progressPct}
          previewMode={previewMode}
          onSignUpToSave={onSignUpToSave}
          onOpenPaywall={(reason, lockedLessonNumber) =>
            setPaywallState({ reason, lockedLessonNumber })
          }
          onPrevious={() => selectLessonIndex(Math.max(0, activeIndex - 1))}
          onNext={() =>
            selectLessonIndex(Math.min(course.modules.length - 1, activeIndex + 1))
          }
          onUpdateModuleProgress={onUpdateModuleProgress}
          onRecordStudyActivity={onRecordStudyActivity}
          onAddQaPost={onAddQaPost}
          onUpvoteQaPost={onUpvoteQaPost}
          onIssueCertificate={onIssueCertificate}
          onViewCertificate={onViewCertificate}
          onMilestoneAchieved={handleMilestoneAchieved}
        />
      </div>

      <AnimatePresence>
        {showOnboardingGuide && (
          <WorkspaceOnboardingModal
            key="workspace-onboarding"
            courseTitle={course.title}
            firstLessonNumber={course.modules[0]?.number ?? '01'}
            firstLessonTitle={course.modules[0]?.title ?? 'Lesson 01'}
            totalModules={course.modules.length}
            previewMode={previewMode}
            onClose={handleDismissOnboarding}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {paywallState && (
          <PaywallUpgradeModal
            course={course}
            reason={paywallState.reason}
            lockedLessonNumber={paywallState.lockedLessonNumber}
            userId={userId}
            learnerName={learnerName}
            enrollment={enrollment}
            entitlementGrants={entitlementGrants}
            onTrialActivated={onEntitlementGranted}
            onClose={() => setPaywallState(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Database,
  Download,
  FileCode2,
  Flame,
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
import type { Course, CourseModule, DeliverableField } from '@/lib/curriculum';
import { LessonDiagram } from './LessonDiagram';
import {
  ActivePracticeCard,
  renderInlineFormattedText,
  TheoryCard,
} from './LessonChallengeCards';
import {
  AWSMD_EASE,
  SPRING_CRITICALLY_DAMPED,
  SPRING_MOMENTUM,
  ScrollReveal,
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
import { PaywallUpgradeModal } from './PaywallUpgradeModal';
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
  if (mod.mode === 'rubric') return 'Final Capstone & Mentor Rubric';
  if (mod.runtime === 'python') return 'In-Browser Python 3 IDE';
  if (mod.runtime === 'sql') return 'Relational SQL Workbench';
  if (mod.runtime === 'prompt') return 'Prompt Engineering Studio';
  return 'Interactive Code Sandbox';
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
  const studyPack = useMemo(
    () => getModuleStudyPack(course.title, activeModule),
    [course.title, activeModule]
  );

  // Left Study Tabs
  const [studyTab, setStudyTab] = useState<'handbook' | 'quiz' | 'notes' | 'qa'>(
    'handbook'
  );
  const [loadedExampleBanner, setLoadedExampleBanner] = useState(false);

  // Knowledge Check State
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(
    savedModule?.quizPassed ? studyPack.knowledgeCheck.correctIndex : null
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
    const customMap = new Map((moduleQaPosts ?? []).map((q) => [q.id, q]));
    const starterIds = new Set(studyPack.initialQa.map((q) => q.id));
    const userAdded = (moduleQaPosts ?? []).filter((q) => !starterIds.has(q.id));
    const starterWithUpdates = studyPack.initialQa.map((q) => customMap.get(q.id) ?? q);
    return [...userAdded, ...starterWithUpdates];
  }, [moduleQaPosts, studyPack.initialQa]);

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

  // Sandbox State
  const [codeDraft, setCodeDraft] = useState<string>(
    savedModule?.codeDraft ?? activeModule.starterCode ?? ''
  );
  const [isRunningSandbox, setIsRunningSandbox] = useState(false);
  const [sandboxLogs, setSandboxLogs] = useState<string[]>([]);
  const [sandboxResults, setSandboxResults] = useState<SandboxTestResult[] | null>(null);
  const [sandboxError, setSandboxError] = useState<string | null>(null);
  const [sqlPreview, setSqlPreview] = useState<Pick<SqlExecutionOutput, 'columns' | 'rows'> | null>(
    null
  );
  const [promptPreview, setPromptPreview] = useState<
    Pick<PromptExecutionOutput, 'renderedPrompts' | 'estimatedTokens'> | null
  >(null);

  // Deliverable Form State
  const [deliverableValues, setDeliverableValues] = useState<Record<string, string>>(
    savedModule?.deliverableValues ?? {}
  );
  const [deliverableErrors, setDeliverableErrors] = useState<Record<string, string>>({});
  const [deliverableNotice, setDeliverableNotice] = useState<string | null>(null);

  // Rubric Portfolio State
  const [capstoneTitle, setCapstoneTitle] = useState<string>(
    savedModule?.rubricSubmission?.capstoneTitle ?? course.capstoneTitle
  );
  const [capstoneSummary, setCapstoneSummary] = useState<string>(
    savedModule?.rubricSubmission?.capstoneSummary ?? ''
  );
  const [artifactUrl, setArtifactUrl] = useState<string>(
    savedModule?.rubricSubmission?.artifactUrl ?? ''
  );
  const [rubricFeedback, setRubricFeedback] = useState<{
    score: number;
    passed: boolean;
    breakdown: Array<{ criterion: string; earned: number; max: number; passed: boolean }>;
  } | null>(
    savedModule?.rubricSubmission
      ? {
          score: savedModule.rubricSubmission.score,
          passed: savedModule.rubricSubmission.score >= 80,
          breakdown: savedModule.rubricSubmission.breakdown,
        }
      : null
  );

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
      deliverableValues,
      quizPassed: savedModule?.quizPassed,
      revealedHintCount: nextCount,
      notes,
      rubricSubmission: savedModule?.rubricSubmission,
    });
  };

  const handleCheckQuiz = () => {
    if (selectedQuizOption === null) return;
    setQuizSubmitted(true);
    const isCorrect = selectedQuizOption === studyPack.knowledgeCheck.correctIndex;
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
    setSandboxError(null);
    setSqlPreview(null);
    setPromptPreview(null);

    let results: SandboxTestResult[] = [];
    let logs: string[] = [];
    let errMsg: string | null = null;

    if (activeModule.runtime === 'python') {
      const pyOut = await runPythonSandbox(codeDraft, tests);
      results = pyOut.results;
      logs = pyOut.logs;
      errMsg = pyOut.error ?? null;
    } else if (activeModule.runtime === 'sql') {
      const sqlOut = runSqlSandbox(activeModule.sqlTables ?? {}, codeDraft, tests);
      results = sqlOut.results;
      logs = sqlOut.logs;
      errMsg = sqlOut.error ?? null;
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
      setPromptPreview({
        renderedPrompts: promptOut.renderedPrompts,
        estimatedTokens: promptOut.estimatedTokens,
      });
    } else {
      const jsOut = runJsSandbox(codeDraft, tests);
      results = jsOut.results;
      logs = jsOut.logs;
    }

    setIsRunningSandbox(false);
    setSandboxLogs(logs);
    setSandboxResults(results);
    setSandboxError(errMsg);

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

  // Validate Structured Deliverable Lab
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
          ? 'All milestone deliverable criteria verified and saved.'
          : 'Deliverable verified! Complete the 1-question Concept Quiz to unlock the next milestone.'
      );
      onUpdateModuleProgress(
        course.id,
        activeModule.id,
        {
          completed: true,
          completedAt: new Date().toISOString(),
          deliverableValues,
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
          subtitle: 'Structured lab verified and milestone unlocked!',
        });
      } else {
        setStudyTab('quiz');
        onMilestoneAchieved({
          kind: 'code',
          milestoneNumber: activeModule.number,
          milestoneTitle: activeModule.title,
          stage: activeModule.scaffoldingStage,
          isCapstone: false,
          subtitle: 'Lab deliverable passed! Answer the concept check to unlock the next lesson.',
        });
      }
    } else {
      setDeliverableNotice(null);
    }
  };

  // Evaluate Final Capstone Rubric
  const handleEvaluateRubric = (e: React.FormEvent) => {
    e.preventDefault();
    const criteria = activeModule.rubricCriteria ?? [];
    const combinedText = `${capstoneTitle} ${capstoneSummary}`.toLowerCase();
    const wordCount = capstoneSummary.trim().split(/\s+/).filter(Boolean).length;

    const breakdown = criteria.map((crit) => {
      let passed = true;
      if (crit.minWordCount && wordCount < crit.minWordCount) {
        passed = false;
      }
      if (crit.requiredKeywordHints && crit.requiredKeywordHints.length > 0) {
        const hitCount = crit.requiredKeywordHints.filter((kw) =>
          combinedText.includes(kw.toLowerCase())
        ).length;
        if (hitCount < 1) {
          passed = false;
        }
      }
      return {
        criterion: crit.criterion,
        earned: passed ? crit.weight : Math.round(crit.weight * 0.4),
        max: crit.weight,
        passed,
      };
    });

    const totalScore = breakdown.reduce((sum, b) => sum + b.earned, 0);
    const passed = totalScore >= 80 && wordCount >= 15;

    setRubricFeedback({
      score: totalScore,
      passed,
      breakdown,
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
        quizPassed: savedModule?.quizPassed,
        revealedHintCount: revealedHints,
        notes,
        rubricSubmission: {
          capstoneTitle: capstoneTitle.trim() || course.capstoneTitle,
          capstoneSummary: capstoneSummary.trim(),
          artifactUrl: artifactUrl.trim(),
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
            'Capstone passed! Claim the Verified Certificate Pass or Pro plan to mint your official QR credential.',
        });
        return;
      }

      const code =
        certificate?.verificationCode ??
        `APEX-2026-${course.id.slice(0, 4).toUpperCase()}-${Math.floor(
          1000 + Math.random() * 9000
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
        rubricScore: totalScore,
        rubricBreakdown: breakdown,
        skillsVerified: COURSE_SKILLS_VERIFIED[course.id] ?? course.outcomes,
        instructorName: 'Apex Academic Board',
        instructorRole: 'Curriculum Review Council',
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
        subtitle: 'Graduated! Your verified certificate and skill matrix are ready.',
      });
    }
  };

  // Keep latest handlers in refs for global developer keyboard shortcuts
  const runSandboxRef = useRef(handleRunSandbox);
  const prevNavRef = useRef(onPrevious);
  const nextNavRef = useRef(onNext);

  useEffect(() => {
    runSandboxRef.current = handleRunSandbox;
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

      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName ?? '';
      const isEditable =
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        Boolean(target?.isContentEditable);

      // Ctrl+Enter / Cmd+Enter runs code in sandbox mode from anywhere in workspace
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

      // ArrowLeft / ArrowRight navigates lessons when focus is not inside a text input/editor
      if (isEditable || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) {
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
    workspaceView,
  ]);

  return (
    <main className="flex-1 min-w-0 bg-[#F8FAFC] px-4 sm:px-8 pt-6 sm:pt-8 pb-24 md:pb-8">
      <div className="max-w-[960px] mx-auto w-full space-y-8">
        {/* STAGE 1: LESSON HANDBOOK & STUDY COMPANION (Read Above) */}
        <section
          aria-label="Lesson Reading & Study Guide"
          className="rounded-2xl bg-white text-[#0F172A] border border-slate-200 shadow-sm p-6 sm:p-8"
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
            <span className="text-xs font-medium text-[#64748B] tabular-nums">
              {activeModule.durationMinutes} min
            </span>
          </div>

          <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            {activeModule.title}
          </h2>

          {/* Goal-Gradient 3-Step Lesson Proximity Strip */}
          <div
            aria-label="Lesson completion steps"
            className="mt-4 grid grid-cols-3 gap-2"
          >
            <button
              type="button"
              onClick={() => setStudyTab('handbook')}
              className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 transition-colors cursor-pointer ${
                studyTab === 'handbook'
                  ? 'bg-[#EFF6FF] border-[#0056D2] text-[#0F172A]'
                  : 'bg-[#F8FAFC] border-slate-200 text-[#475569] hover:border-[#0056D2]/40'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-[#0056D2] text-white text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                1
              </span>
              <span className="text-xs font-bold truncate">Read Guide</span>
            </button>

            <button
              type="button"
              onClick={() => setStudyTab('quiz')}
              className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 transition-colors cursor-pointer ${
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
              <span className="text-xs font-bold truncate">
                {savedModule?.quizPassed ? 'Quiz Passed' : 'Pass Quiz'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleJumpToPractice}
              className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 transition-colors cursor-pointer ${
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
              <span className="text-xs font-bold truncate">
                {savedModule?.completed
                  ? 'Verified'
                  : activeModule.mode === 'sandbox'
                    ? 'Verify Code'
                    : 'Complete Lab'}
              </span>
            </button>
          </div>

          {/* Study Companion Navigation Tabs */}
          <div className="mt-4 inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-slate-200">
            <button
              type="button"
              onClick={() => setStudyTab('handbook')}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studyTab === 'handbook'
                  ? 'bg-white text-[#0056D2] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Handbook</span>
            </button>
            <button
              type="button"
              onClick={() => setStudyTab('quiz')}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studyTab === 'quiz'
                  ? 'bg-white text-[#0056D2] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {savedModule?.quizPassed ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F2A900]" />
              ) : (
                <HelpCircle className="w-3.5 h-3.5" />
              )}
              <span>Quiz</span>
            </button>
            <button
              type="button"
              onClick={() => setStudyTab('notes')}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studyTab === 'notes'
                  ? 'bg-white text-[#0056D2] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <StickyNote className="w-3.5 h-3.5" />
              <span>Notes ({notes.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setStudyTab('qa')}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studyTab === 'qa'
                  ? 'bg-white text-[#0056D2] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Q&amp;A ({combinedQa.length})</span>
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
                      <span>{handbook.puzzlePiece}</span>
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
                      <span className="text-[11px] font-semibold text-[#64748B] tabular-nums">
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

                  {/* Live Runnable Example (Intentionally Dark Terminal Syntax Frame) */}
                  <div className="rounded-2xl bg-[#00153D] text-white p-5 sm:p-6 space-y-3 border border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#F2A900]">
                          Walkthrough Example
                        </p>
                        <h3 className="text-sm font-extrabold text-white mt-0.5">
                          {handbook.liveExample.title}
                        </h3>
                      </div>

                      {activeModule.mode === 'sandbox' && (
                        <button
                          type="button"
                          onClick={handleLoadExampleIntoWorkspace}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {loadedExampleBanner ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Loaded into Sandbox Below</span>
                            </>
                          ) : (
                            <>
                              <PlayCircle className="w-3.5 h-3.5" />
                              <span>Load into Sandbox</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-white/80 leading-relaxed">
                      {renderInlineFormattedText(handbook.liveExample.description, 'dark')}
                    </p>

                    <pre className="rounded-xl bg-[#000B24] border border-white/10 p-3.5 font-mono text-xs text-[#FFE264] overflow-x-auto leading-relaxed">
                      {handbook.liveExample.code}
                    </pre>

                    <div className="rounded-xl bg-[#00205B] border border-white/10 p-3 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                        Expected Output
                      </p>
                      <pre className="font-mono text-xs text-white/90 whitespace-pre-wrap">
                        {handbook.liveExample.expectedOutput}
                      </pre>
                    </div>
                  </div>

                  {/* Wrong vs Right Beginner Mistake Comparison */}
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                      <AlertTriangle className="w-4 h-4 text-[#F2A900] shrink-0" />
                      <span>Common Beginner Mistake: {handbook.commonMistake.title}</span>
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
                        ? 'Scroll to Sandbox Below'
                        : activeModule.mode === 'deliverable'
                          ? 'Scroll to Deliverable Lab'
                          : 'Scroll to Capstone Rubric'
                    }
                  />
                </>
              ) : (
                <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 text-[#0F172A] p-5 space-y-3">
                  <h3 className="text-base font-extrabold text-[#0F172A]">
                    {activeModule.title}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {activeModule.lessonSummary}
                  </p>
                </div>
              )}

              {/* End-of-Reading Transition Bar -> Sandbox Below */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleDownloadCheatSheet}
                  className="tactile-press inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-slate-300 hover:border-[#0056D2] bg-white text-xs font-bold text-[#0F172A] transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#0056D2]" />
                  <span>Download Cheat Sheet (.md)</span>
                </button>

                <button
                  type="button"
                  onClick={handleJumpToPractice}
                  className="tactile-press inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  <span>
                    {activeModule.mode === 'sandbox'
                      ? 'Finished Reading? Open Sandbox Below'
                      : activeModule.mode === 'deliverable'
                        ? 'Finished Reading? Complete Deliverable Lab'
                        : 'Finished Reading? Submit Capstone Below'}
                  </span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: QUICK KNOWLEDGE CHECK */}
          {studyTab === 'quiz' && (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0056D2]">
                  Quick Concept Check
                </p>
                {savedModule?.completed &&
                  !savedModule?.quizPassed &&
                  activeIndex < course.modules.length - 1 && (
                    <p className="text-xs font-semibold text-[#0F172A] bg-[#FEF3C7] border border-[#F2A900]/45 rounded-lg px-3 py-2">
                      Lesson work verified! Answer this quick check to unlock the next lesson.
                    </p>
                  )}
                <p className="text-sm font-bold text-[#0F172A] leading-snug">
                  {studyPack.knowledgeCheck.question}
                </p>

                <div className="space-y-2">
                  {studyPack.knowledgeCheck.options.map((opt, idx) => {
                    const selected = selectedQuizOption === idx;
                    const isCorrect = idx === studyPack.knowledgeCheck.correctIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSelectedQuizOption(idx);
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
                        {opt}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={selectedQuizOption === null}
                  onClick={handleCheckQuiz}
                  className="tactile-press min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold disabled:opacity-40 cursor-pointer shadow-sm"
                >
                  Check Answer
                </button>

                {quizSubmitted && (
                  selectedQuizOption === studyPack.knowledgeCheck.correctIndex ? (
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
                          className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#F2A900] text-[#00205B]"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </motion.span>
                        <span>Quiz Passed — Great Understanding!</span>
                      </div>
                      <p className="leading-relaxed">
                        {studyPack.knowledgeCheck.explanation}
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`quiz-miss-${selectedQuizOption}`}
                      animate={{ x: [-5, 5, -3, 3, 0] }}
                      transition={{ duration: 0.3 }}
                      className="mt-2 rounded-xl bg-red-50 border border-red-300 p-3 text-xs text-red-950 leading-relaxed"
                    >
                      <strong>Review:</strong> {studyPack.knowledgeCheck.explanation}
                    </motion.div>
                  )
                )}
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
                <p className="text-xs text-[#64748B] pt-2">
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
                  className="flex-1 rounded-xl bg-[#F8FAFC] border border-slate-300 px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:border-[#0056D2]"
                />
                <button
                  type="submit"
                  className="tactile-press px-4 py-2 rounded-xl bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  Post
                </button>
              </form>

              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {combinedQa.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                      <span className="font-bold text-[#0F172A]">
                        {q.author} · {q.role}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpvoteQaPost(activeModule.id, q)}
                        className="inline-flex items-center gap-1 font-bold text-[#0056D2] hover:text-[#0041A3] cursor-pointer tabular-nums"
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span>{q.upvotes}</span>
                      </button>
                    </div>
                    <p className="font-semibold text-[#0F172A]">{q.question}</p>
                    {q.reply && (
                      <p className="text-[#475569] leading-relaxed pt-1 border-t border-slate-200">
                        {q.reply}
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
            className="scroll-mt-24 rounded-2xl bg-white border border-slate-200 shadow-md overflow-hidden"
          >
            {/* Top Toolbar & Practice Brief (Daylight Surface) */}
            <div className="p-6 sm:p-8 border-b border-slate-200 bg-white space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={revealedHints >= studyPack.hints.length}
                    onClick={handleRevealHint}
                    className="tactile-press inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-[#EFF6FF] border border-[#0056D2]/25 hover:border-[#0056D2] text-xs font-bold text-[#0056D2] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-[#F2A900]" />
                    <span>
                      {revealedHints >= studyPack.hints.length
                        ? `All Hints Revealed (${studyPack.hints.length}/${studyPack.hints.length})`
                        : `Reveal Hint (${revealedHints}/${studyPack.hints.length})`}
                    </span>
                  </button>

                  <div className="hidden md:flex items-center gap-2 text-[11px] text-[#64748B]">
                    <Keyboard className="w-3.5 h-3.5 text-[#0056D2] shrink-0" />
                    <span className="inline-flex items-center gap-1">
                      <kbd className="rounded bg-[#F8FAFC] border border-slate-300 px-1.5 py-0.5 font-mono text-[10px] text-[#0F172A]">
                        Shift/⌘+Enter
                      </kbd>
                      <span>Run</span>
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <kbd className="rounded bg-[#F8FAFC] border border-slate-300 px-1.5 py-0.5 font-mono text-[10px] text-[#0F172A]">
                        ←/→
                      </kbd>
                      <span>Lesson</span>
                    </span>
                  </div>
                </div>

                {savedModule?.completed && (
                  <div className="inline-flex p-1 rounded-lg bg-[#F1F5F9] border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setWorkspaceView('work')}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                        workspaceView === 'work'
                          ? 'bg-[#0056D2] text-white shadow-xs'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      Your Work
                    </button>
                    <button
                      type="button"
                      onClick={() => setWorkspaceView('solution')}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                        workspaceView === 'solution'
                          ? 'bg-[#0056D2] text-white shadow-xs'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      Reference Solution
                    </button>
                  </div>
                )}
              </div>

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
                        {activeModule.deliverableTitle}
                      </h3>
                    </div>

                    {activeModule.mode === 'sandbox' && (
                      <button
                        type="button"
                        onClick={() => {
                          const starter = activeModule.starterCode ?? '';
                          setCodeDraft(starter);
                          setSandboxResults(null);
                          setSandboxLogs([]);
                          setSandboxError(null);
                          setSqlPreview(null);
                          setPromptPreview(null);
                          if (savedModule) {
                            onUpdateModuleProgress(course.id, activeModule.id, {
                              ...savedModule,
                              codeDraft: starter,
                            });
                          }
                        }}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-[#F1F5F9] hover:bg-slate-200 border border-slate-200 text-xs font-semibold text-[#0F172A] cursor-pointer whitespace-nowrap"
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
                        ? 'Your Capstone Mission'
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

            {/* Unlocked Staff Reference Solution Walkthrough (Intentionally Dark Code Surface) */}
            {workspaceView === 'solution' && savedModule?.completed ? (
              <div className="editor-dark-scroll bg-[#00153D] p-6 sm:p-8 flex flex-col space-y-4 text-white">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#F2A900]">
                    Verified Reference Solution
                  </p>
                  <h3 className="text-base font-bold text-white mt-0.5">
                    Staff Exemplar — {activeModule.title}
                  </h3>
                  <p className="mt-1 text-xs text-white/75 leading-relaxed">
                    Compare your verified implementation against the staff reference pattern below.
                  </p>
                </div>

                <pre className="rounded-xl bg-[#000B24] border border-white/15 p-4 font-mono text-xs sm:text-sm text-[#FFE264] overflow-x-auto whitespace-pre-wrap leading-relaxed">
                  {studyPack.referenceSolution}
                </pre>
              </div>
            ) : (
              <>
                {/* MODE 1: MULTI-RUNTIME CODE SANDBOX (Preserved Dark IDE & Console Surface) */}
                {activeModule.mode === 'sandbox' && (
                  <div className="editor-dark-scroll bg-[#00153D] p-5 sm:p-7 space-y-4 text-white">
                    {/* Multi-File Explorer Strip */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {inspectableFiles.map((file) => {
                        const isSelected = selectedFileTab === file.filename;
                        return (
                          <button
                            key={file.filename}
                            type="button"
                            onClick={() => setSelectedFileTab(file.filename)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isSelected
                                ? 'bg-[#000B24] border border-[#F2A900] text-[#FFE264]'
                                : 'bg-[#00205B] border border-white/10 text-white/75 hover:text-white'
                            }`}
                          >
                            <FileCode2 className="w-3.5 h-3.5" />
                            <span>{file.filename}</span>
                            {file.readOnly && (
                              <span className="text-[10px] text-white/45">(read-only)</span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Editor OR Read-Only Fixture Viewer */}
                    <div className="flex flex-col space-y-2.5">
                      {activeInspectFile?.readOnly ? (
                        <pre className="w-full min-h-[260px] rounded-xl bg-[#000B24] border border-white/15 p-4 font-mono text-xs text-white/85 overflow-auto whitespace-pre-wrap leading-relaxed">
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
                            Milestone Code Editor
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
                            className={`w-full min-h-[260px] rounded-xl bg-[#000B24] border p-4 font-mono text-xs sm:text-sm text-[#FFE264] leading-relaxed focus:outline-none transition-colors ${
                              editorAllPassed
                                ? 'border-[#F2A900] focus:border-[#FFE264]'
                                : 'border-white/15 focus:border-[#F2A900]'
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
                          className="rounded-xl bg-[#003087] border border-[#F2A900] px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-white"
                        >
                          <div className="flex items-center gap-2.5 font-bold">
                            <motion.span
                              initial={{ rotate: -20, scale: 0.5 }}
                              animate={{ rotate: [0, 14, -8, 0], scale: [0.7, 1.2, 1] }}
                              transition={{ duration: 0.45 }}
                              className="w-6 h-6 rounded-lg bg-[#F2A900] text-[#00205B] flex items-center justify-center shrink-0"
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
                              className="px-3 py-1 rounded-full bg-[#F2A900] text-[#00205B] font-extrabold text-[11px] whitespace-nowrap cursor-pointer"
                            >
                              Take Quiz →
                            </button>
                          )}
                        </motion.div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="text-xs text-white/70">
                        {savedModule?.completed
                          ? 'Milestone verified — Reference Solution unlocked above'
                          : activeModule.runtime === 'sql'
                            ? 'Run query to inspect relational result grid and pass assertions'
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
                        title="Run & Verify Milestone (Shift+Enter or Ctrl/Cmd+Enter)"
                        className="tactile-press inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap shadow-sm"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>
                          {isRunningSandbox ? 'Executing & Verifying...' : 'Run & Verify Milestone'}
                        </span>
                        <kbd className="hidden sm:inline-block rounded bg-[#00205B]/15 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#00205B]">
                          ⇧↵
                        </kbd>
                      </button>
                    </div>

                    {/* SQL Live Relational Result Grid */}
                    {sqlPreview && (
                      <div className="rounded-xl bg-[#000B24] border border-white/15 p-3.5 space-y-2 overflow-x-auto">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#FFE264]">
                          <span>Query Result Grid</span>
                          <span className="tabular-nums text-white/65">
                            {sqlPreview.rows.length} rows
                          </span>
                        </div>
                        {sqlPreview.rows.length === 0 ? (
                          <p className="text-xs text-white/60 font-mono">
                            (0 rows returned)
                          </p>
                        ) : (
                          <table className="w-full text-left border-collapse font-mono text-xs">
                            <thead>
                              <tr className="border-b border-white/15 text-[#FFE264]">
                                {sqlPreview.columns.map((col) => (
                                  <th key={col} className="py-1.5 pr-4 font-bold">
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/10 text-white/85">
                              {sqlPreview.rows.slice(0, 10).map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {sqlPreview.columns.map((col) => (
                                    <td key={col} className="py-1.5 pr-4 tabular-nums">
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
                      <div className="rounded-xl bg-[#000B24] border border-white/15 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#FFE264]">
                          <span>Prompt Fixture Evaluation Preview</span>
                          <span className="tabular-nums font-mono text-white/70">
                            ~{promptPreview.estimatedTokens} tokens
                          </span>
                        </div>
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                          {promptPreview.renderedPrompts.map((rp) => (
                            <div
                              key={rp.label}
                              className="rounded-lg bg-[#00205B]/70 border border-white/10 p-2.5 text-xs space-y-1"
                            >
                              <p className="font-bold text-[#FFE264]">{rp.label}</p>
                              <pre className="font-mono text-[11px] text-white/85 whitespace-pre-wrap">
                                {rp.simulatedOutput}
                              </pre>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Live Console / Stdout Output */}
                    {sandboxLogs.length > 0 && (
                      <div className="rounded-xl bg-[#000B24] border border-white/15 p-3.5 space-y-1.5">
                        <div className="flex items-center gap-2 text-[11px] font-bold text-[#FFE264]">
                          <Terminal className="w-3.5 h-3.5" />
                          <span>Live Console Output</span>
                        </div>
                        <div className="font-mono text-xs text-white/85 space-y-1 max-h-28 overflow-y-auto">
                          {sandboxLogs.map((line, i) => (
                            <div key={`${i}-${line}`} className="truncate">
                              &gt; {line}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {sandboxError && (
                      <div className="rounded-xl bg-red-950/60 border border-red-400/40 p-4 text-xs text-red-100">
                        {sandboxError}
                      </div>
                    )}

                    {sandboxResults && (
                      <motion.div
                        key={`results-${sandboxSuccessKey}-${sandboxResults.filter((r) => r.passed).length}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22 }}
                        className={`rounded-xl bg-[#00205B] border p-4 space-y-2.5 ${
                          editorAllPassed ? 'border-[#F2A900]' : 'border-white/15'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span>Automated Unit Test Results</span>
                          <span className="tabular-nums text-[#FFE264]">
                            {sandboxResults.filter((r) => r.passed).length}/
                            {sandboxResults.length} Passed
                          </span>
                        </div>

                        {sandboxResults.map((res, idx) => (
                          <motion.div
                            key={res.id}
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05, duration: 0.18 }}
                            className="flex items-start gap-2.5 text-xs pt-2 border-t border-white/10"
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
                              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                            )}
                            <div>
                              <p className="font-semibold text-white">
                                {res.passed ? 'PASS' : 'FAIL'} — {res.label}
                              </p>
                              <p className="text-white/65 mt-0.5">
                                Expected: {res.expectedDescription}
                                {res.error ? ` (Error: ${res.error})` : ''}
                              </p>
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
                              className="mt-3 rounded-xl bg-[#00153D] border border-[#F2A900]/45 p-3.5 text-xs space-y-2"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 font-extrabold text-[#FFE264]">
                                  <Lightbulb className="w-4 h-4 text-[#F2A900] shrink-0" />
                                  <span>
                                    Why {failedTests.length} check{failedTests.length === 1 ? '' : 's'} failed &amp; Next Hint
                                  </span>
                                </span>
                                {hasUnrevealedHint && (
                                  <button
                                    type="button"
                                    onClick={handleRevealHint}
                                    className="tactile-press min-h-[36px] px-3 py-1.5 rounded-lg bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
                                  >
                                    Reveal Hint #{nextHintIndex + 1}
                                  </button>
                                )}
                              </div>
                              <p className="text-white/85 leading-relaxed">
                                Focus on <strong className="text-white">{firstFailure.label}</strong>: verify your implementation satisfies{' '}
                                <span className="text-[#FFE264]">{firstFailure.expectedDescription}</span>.
                                {firstFailure.error ? ` Runtime reported: ${firstFailure.error}.` : ''}
                              </p>
                              {shownHint && revealedHints > 0 && (
                                <p className="text-white/80 leading-relaxed pt-1 border-t border-white/10">
                                  <strong className="text-[#FFE264]">Hint {revealedHints}:</strong>{' '}
                                  {renderInlineFormattedText(shownHint, 'dark')}
                                </p>
                              )}
                              {handbook?.commonMistake && (
                                <p className="text-[11px] text-white/65">
                                  Watch out for: <span className="text-white/85 font-semibold">{handbook.commonMistake.title}</span>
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
                                {field.label}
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
                                className={`w-full rounded-xl bg-[#F8FAFC] border px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none transition-colors ${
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
                                className={`w-full rounded-xl bg-[#F8FAFC] border px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none transition-colors ${
                                  liveValid
                                    ? 'border-[#0056D2]/60 focus:border-[#0056D2]'
                                    : 'border-slate-300 focus:border-[#0056D2]'
                                }`}
                              />
                            )}

                            <p className="text-[11px] text-[#64748B]">{field.helperText}</p>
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
                          transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                          className="rounded-xl bg-[#EFF6FF] border border-[#0056D2]/30 p-4 flex items-center gap-2.5 text-xs font-semibold text-[#0F172A]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0" />
                          <span>{deliverableNotice}</span>
                        </motion.div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                      <span className="text-xs text-[#64748B]">
                        {savedModule?.completed
                          ? 'Deliverable verified — Reference Solution unlocked above'
                          : 'Meets all policy thresholds to unlock next milestone'}
                      </span>

                      <button
                        type="submit"
                        className="tactile-press min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
                      >
                        Verify Deliverable
                      </button>
                    </div>
                  </form>
                )}

                {/* MODE 3: GUIDED CAPSTONE PORTFOLIO & MENTOR RUBRIC (Daylight Surface) */}
                {activeModule.mode === 'rubric' && (
                  <form
                    onSubmit={handleEvaluateRubric}
                    className="p-6 sm:p-8 bg-white text-[#0F172A] space-y-5"
                  >
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label htmlFor="capstone-title" className="block text-xs font-bold text-[#0F172A]">
                          Capstone Project Title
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
                            Architecture &amp; Implementation Brief (min 20 words covering key concepts)
                          </label>
                          {(() => {
                            const words = capstoneSummary.trim().split(/\s+/).filter(Boolean).length;
                            const meetsWords = words >= 20;
                            return (
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-bold tabular-nums ${
                                  meetsWords ? 'text-[#0056D2]' : 'text-[#64748B]'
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
                                <span>{words}/20+ words</span>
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
                          placeholder="Summarize how your prior milestones work together, key edge-case guards, and measurable outcomes..."
                          className={`w-full rounded-xl bg-[#F8FAFC] border px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none transition-colors ${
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
                          placeholder="https://github.com/your-handle/capstone-project"
                          className="w-full rounded-xl bg-[#F8FAFC] border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0056D2]"
                        />
                      </div>

                      {/* Live Rubric Criteria Table */}
                      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
                          <span>Mentor Evaluation Rubric</span>
                          <span className="text-[#0056D2] tabular-nums">
                            {rubricFeedback ? `Score: ${rubricFeedback.score}/100` : 'Passing: >= 80/100'}
                          </span>
                        </div>

                        {(activeModule.rubricCriteria ?? []).map((crit, i) => {
                          const row = rubricFeedback?.breakdown[i];
                          return (
                            <div
                              key={crit.id}
                              className="pt-2 border-t border-slate-200 flex items-start justify-between gap-3 text-xs"
                            >
                              <div>
                                <p className="font-semibold text-[#0F172A]">{crit.criterion}</p>
                                <p className="text-[#475569] mt-0.5">{crit.targetDescription}</p>
                              </div>
                              <span className="font-mono font-bold tabular-nums shrink-0 text-[#0056D2]">
                                {row ? `${row.earned}/${row.max}` : `${crit.weight} pts`}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {rubricFeedback && !rubricFeedback.passed && (
                        <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-900">
                          Your brief scored {rubricFeedback.score}/100. Expand your explanation (20+ words referencing the core criteria above) to pass the 80-point threshold and mint your certificate.
                        </div>
                      )}

                      {rubricFeedback?.passed && (
                        <div className="rounded-xl bg-[#EFF6FF] border border-[#0056D2]/30 p-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 text-xs font-bold text-[#0F172A]">
                            <Award className="w-5 h-5 text-[#F2A900] shrink-0" />
                            <span>
                              {!previewMode && !canMintCert
                                ? `Capstone Verified (${rubricFeedback.score}/100) — Claim Verified Certificate Pass to Mint`
                                : `Capstone Verified (${rubricFeedback.score}/100) — Certificate Issued`}
                            </span>
                          </div>
                          {!previewMode && !canMintCert ? (
                            <button
                              type="button"
                              onClick={() => onOpenPaywall('certificate')}
                              className="px-4 py-1.5 rounded-full bg-[#F2A900] text-[#00205B] text-xs font-bold cursor-pointer"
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
                      <span className="text-xs text-[#64748B]">
                        Graduates with QR Certificate, Skill Matrix &amp; Portfolio Entry
                      </span>
                      <button
                        type="submit"
                        className="tactile-press min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
                      >
                        Submit Capstone &amp; Grade Rubric
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </section>
        </ScrollReveal>

        {/* Peak-End Lesson 12 Capstone Completion Celebration Banner */}
        {activeIndex === course.modules.length - 1 && Boolean(savedModule?.completed) && (
          <motion.section
            aria-label="Capstone Course Completion Celebration"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: AWSMD_EASE }}
            className="rounded-2xl bg-gradient-to-br from-[#EFF6FF] via-white to-[#FEFCE8] border-2 border-[#0056D2]/30 p-6 sm:p-7 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0056D2]">
                  <Award className="w-4 h-4 text-[#F2A900]" />
                  <span>Capstone Milestone Complete · {completedCount}/{course.modules.length} Lessons ({progressPct}%)</span>
                </p>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                  You graduated from {course.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] max-w-2xl leading-relaxed">
                  Your graded capstone, skill transcript, and portfolio artifact are saved. Download your verified certificate or share your cryptographic verification ID with employers.
                </p>
              </div>

              {(savedModule?.rubricSubmission?.score ?? certificate?.rubricScore) !== undefined && (
                <div className="rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-right shrink-0">
                  <p className="text-[11px] font-semibold text-[#64748B]">Rubric Score</p>
                  <p className="text-xl font-extrabold text-[#0056D2] tabular-nums">
                    {savedModule?.rubricSubmission?.score ?? certificate?.rubricScore}/100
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

              {!previewMode && !canMintCert ? (
                <button
                  type="button"
                  onClick={() => onOpenPaywall('certificate')}
                  className="tactile-press inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer shadow-sm"
                >
                  <Award className="w-4 h-4" />
                  <span>Claim Verified Certificate Pass</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onViewCertificate}
                  className="tactile-press inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer shadow-sm"
                >
                  <Award className="w-4 h-4" />
                  <span>Open Verified Certificate</span>
                </button>
              )}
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={onPrevious}
              title="Previous Lesson (Left Arrow)"
              className="tactile-press inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border border-slate-300 hover:border-[#0056D2] text-xs font-bold text-[#0F172A] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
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
                  className="tactile-press inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <span>Save &amp; Unlock Lesson 02</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : nextPaywallLocked ? (
                <button
                  type="button"
                  onClick={() =>
                    onOpenPaywall('lessons', course.modules[activeIndex + 1]?.number)
                  }
                  data-testid="unlock-paid-lessons-btn"
                  className="tactile-press inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Unlock Lessons 04–12</span>
                </button>
              ) : savedModule?.completed && !savedModule?.quizPassed ? (
                <button
                  type="button"
                  onClick={() => {
                    setStudyTab('quiz');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer whitespace-nowrap shadow-sm"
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
                  className="tactile-press inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shadow-sm"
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
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 flex items-center justify-between gap-2 shadow-[0_-6px_20px_rgba(15,23,42,0.08)]"
      >
        {activeModule.mode === 'sandbox' ? (
          <button
            type="button"
            disabled={isRunningSandbox}
            onClick={() => {
              handleJumpToPractice();
              void handleRunSandbox();
            }}
            className="tactile-press flex-1 min-h-[44px] px-3 rounded-full border border-slate-300 bg-white text-[#0F172A] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            <Play className="w-3.5 h-3.5 fill-current text-[#0056D2]" />
            <span>{isRunningSandbox ? 'Verifying...' : 'Run Sandbox'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleJumpToPractice}
            className="tactile-press flex-1 min-h-[44px] px-3 rounded-full border border-slate-300 bg-white text-[#0F172A] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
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
              className="tactile-press flex-1 min-h-[44px] px-3 rounded-full bg-[#0056D2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Certificate</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleJumpToPractice}
              className="tactile-press flex-1 min-h-[44px] px-3 rounded-full bg-[#0056D2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>Submit Capstone</span>
            </button>
          )
        ) : previewMode ? (
          <button
            type="button"
            onClick={onSignUpToSave}
            className="tactile-press flex-1 min-h-[44px] px-3 rounded-full bg-[#0056D2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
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
            className="tactile-press flex-1 min-h-[44px] px-3 rounded-full bg-[#0056D2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Unlock 04–12</span>
          </button>
        ) : nextUnlocked ? (
          <button
            type="button"
            onClick={onNext}
            className="tactile-press flex-1 min-h-[44px] px-3 rounded-full bg-[#0056D2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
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
            className="tactile-press flex-1 min-h-[44px] px-3 rounded-full bg-[#0056D2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{savedModule?.quizPassed ? 'Complete Practice' : 'Take Quiz'}</span>
          </button>
        )}
      </div>
    </main>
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
}: CoursePlayerProps) {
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
    const raw = Math.min(enrollment.currentModuleIndex ?? 0, course.modules.length - 1);
    if (!previewMode && !hasFullCourseAccess && raw >= FREE_SIGNED_IN_LESSON_COUNT) {
      return FREE_SIGNED_IN_LESSON_COUNT - 1;
    }
    return raw;
  });
  const [openedPhases, setOpenedPhases] = useState<Record<number, boolean>>(() => {
    const initialIdx = Math.min(enrollment.currentModuleIndex ?? 0, course.modules.length - 1);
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
  };
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [achievement, setAchievement] = useState<AchievementEvent | null>(null);
  const [paywallState, setPaywallState] = useState<{
    reason: 'lessons' | 'certificate';
    lockedLessonNumber?: string;
  } | null>(null);

  useEffect(() => {
    if (!achievement) return;
    const timer = window.setTimeout(() => {
      setAchievement(null);
    }, 6000);
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAchievement(null);
    };
    window.addEventListener('keydown', onEscape);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onEscape);
    };
  }, [achievement]);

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
        ? 'Final Step: Capstone'
        : completedCount === 0
          ? 'Start Phase 1 Momentum'
          : completedCount < 4
            ? `${4 - completedCount} lesson${4 - completedCount === 1 ? '' : 's'} to Phase 2`
            : completedCount < 8
              ? `${8 - completedCount} lesson${8 - completedCount === 1 ? '' : 's'} to Capstone`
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
      title: 'Phase 3 · Capstone',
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
                <p className="text-[11px] font-medium text-[#64748B] tabular-nums mt-0.5">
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
                  {phase.items.map(({ mod, idx }) => {
                    const paidLocked = isPaidLocked(idx);
                    const unlocked = isModuleUnlocked(idx);
                    const completed = Boolean(enrollment.modules[mod.id]?.completed);
                    const active = idx === activeIndex;

                    return (
                      <button
                        key={mod.id}
                        type="button"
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
                                ? 'bg-slate-50 border-slate-200 text-[#64748B] hover:border-[#F2A900]/75 cursor-pointer'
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
                          <div className="flex items-center gap-2 text-[11px] font-medium text-[#64748B]">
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
                                paidLocked ? 'text-[#B45309]' : 'text-[#64748B]'
                              }`}
                            >
                              {previewMode
                                ? 'Create free account to unlock'
                                : paidLocked
                                  ? 'Pro / Course Unlock'
                                  : idx > 0 &&
                                      enrollment.modules[course.modules[idx - 1].id]
                                        ?.completed
                                    ? `Pass Lesson ${course.modules[idx - 1]?.number} Quiz to unlock`
                                    : `Complete Lesson ${course.modules[idx - 1]?.number} to unlock`}
                            </p>
                          )}
                        </div>
                      </button>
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
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col relative overflow-x-hidden">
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
                    initial={{ scale: 0.6, rotate: -14 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={SPRING_MOMENTUM}
                    className="w-11 h-11 rounded-xl bg-[#F2A900] text-[#00205B] flex items-center justify-center shrink-0"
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
                        ? 'Course Complete · Capstone Verified'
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
                          · Rubric {achievement.rubricScore}/100
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setAchievement(null)}
                  className="tactile-press w-9 h-9 rounded-lg text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Dismiss achievement notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Goal-Gradient Momentum Summary inside Celebration Card */}
              <div className="mt-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 flex items-center justify-between gap-3 text-[11px]">
                <span className="font-semibold text-[#334155] tabular-nums">
                  Progress: <strong className="text-[#0056D2]">{progressPct}%</strong> ({completedCount}/{course.modules.length}) · {momentumHeadline}
                </span>
                {studyStreak.currentStreak > 0 && (
                  <span className="inline-flex items-center gap-1 font-bold text-[#0F172A] shrink-0 tabular-nums">
                    <Flame className="w-3.5 h-3.5 text-[#F2A900]" />
                    <span>{studyStreak.currentStreak}d</span>
                  </span>
                )}
              </div>

              {(achievement.isCapstone || achievement.nextIndex !== undefined || previewMode) && (
                <div className="mt-3.5 pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
                  {previewMode ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAchievement(null);
                        onSignUpToSave?.();
                      }}
                      className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer"
                    >
                      <span>Save Progress &amp; Unlock Lesson 02</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : achievement.isCapstone ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAchievement(null);
                        onViewCertificate();
                      }}
                      className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer"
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
                        className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer"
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
                        className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer"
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
      <div className="sticky top-0 z-30 glass-daylight border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-expanded={sidebarOpen}
            aria-controls="course-module-sidebar"
            data-testid="toggle-module-sidebar"
            className="tactile-press inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#F1F5F9] hover:bg-slate-200 border border-slate-200 text-xs font-bold text-[#0F172A] shrink-0 cursor-pointer"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="w-4 h-4 text-[#0056D2]" />
            ) : (
              <PanelLeftOpen className="w-4 h-4 text-[#0056D2]" />
            )}
            <span className="hidden sm:inline">
              {sidebarOpen ? 'Hide Modules' : `Modules (${course.modules.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={onExit}
            className="tactile-press inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-[#334155] hover:text-[#0F172A] shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Back to Catalog</span>
            <span className="md:hidden">Catalog</span>
          </button>

          <div className="min-w-0 pl-1">
            <p className="text-[11px] font-bold text-[#0056D2] truncate">
              {course.track}
            </p>
            <h1 className="text-sm sm:text-base font-extrabold text-[#0F172A] truncate">
              {course.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="hidden md:flex items-center gap-4 text-xs text-[#475569]">
            <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
              <Flame className="w-4 h-4 text-[#F2A900]" />
              <span>{studyStreak.currentStreak}-Day Streak</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
              <Clock className="w-4 h-4 text-[#0056D2]" />
              <span>{remainingFormatted}</span>
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2.5">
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
                {progressPct}%
              </span>
            </div>
            <div className="leading-tight">
              <span className="block text-xs font-bold tabular-nums text-[#0F172A]">
                {completedCount}/{course.modules.length} Lessons
              </span>
              <span className="block text-[10px] font-semibold text-[#0056D2]">
                {momentumHeadline}
              </span>
            </div>
          </div>

          {previewMode && onSignUpToSave ? (
            <button
              type="button"
              onClick={onSignUpToSave}
              className="tactile-press inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer shadow-sm"
            >
              <span>Create Free Account to Save</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            certificate && (
              <button
                type="button"
                onClick={onViewCertificate}
                className="tactile-press inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-bold transition-colors cursor-pointer shadow-sm"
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
          <div className="max-w-[1520px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
            <p className="text-[#334155] font-medium">
              <strong className="text-[#0056D2]">Free Lesson 01 Preview:</strong>{' '}
              Read the handbook, run the sandbox below, and pass the quiz freely. Sign up free to unlock Lessons 02–03 and save progress.
            </p>
            {onSignUpToSave && (
              <button
                type="button"
                onClick={onSignUpToSave}
                className="tactile-press font-bold text-[#0056D2] hover:underline whitespace-nowrap cursor-pointer"
              >
                Create Free Account →
              </button>
            )}
          </div>
        </div>
      ) : !hasFullCourseAccess ? (
        <div className="bg-[#EFF6FF] border-b border-[#0056D2]/20 px-4 sm:px-6 py-2.5">
          <div className="max-w-[1520px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
            <p className="text-[#334155] font-medium">
              <strong className="text-[#0056D2]">Freemium Tier (Lessons 01–03 Free):</strong>{' '}
              Unlock Modules 04–12 and Verified Capstone Certificates with Apex Pro or Lifetime Course access.
            </p>
            <button
              type="button"
              onClick={() => setPaywallState({ reason: 'lessons', lockedLessonNumber: '04' })}
              data-testid="banner-upgrade-btn"
              className="tactile-press font-bold text-[#0056D2] hover:underline whitespace-nowrap cursor-pointer"
            >
              Upgrade via Ziina →
            </button>
          </div>
        </div>
      ) : null}

      {/* Main Layout: Collapsible Left Module Side Menu + Vertical Lesson-to-Sandbox Flow */}
      <div className="flex-1 max-w-[1560px] w-full mx-auto flex flex-col lg:flex-row">
        {/* Mobile Collapsible Module Drawer (< lg) */}
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: AWSMD_EASE }}
              className="lg:hidden bg-white border-b border-slate-200 overflow-hidden"
            >
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    3-Phase Roadmap ({course.modules.length} Lessons)
                  </p>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="min-h-[36px] px-2 text-xs font-semibold text-[#0056D2] cursor-pointer"
                  >
                    Collapse
                  </button>
                </div>
                {momentumCard}
                {roadmapItems}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Desktop Smoothly Collapsible Left Side Menu (>= lg) */}
        <motion.aside
          id="course-module-sidebar"
          initial={false}
          animate={{
            width: sidebarOpen ? 320 : 0,
            opacity: sidebarOpen ? 1 : 0,
          }}
          transition={{ duration: 0.32, ease: AWSMD_EASE }}
          aria-hidden={!sidebarOpen}
          className={`hidden lg:block shrink-0 bg-white overflow-hidden ${
            sidebarOpen ? 'border-r border-slate-200' : 'border-r-0 pointer-events-none'
          }`}
        >
          <div className="w-[320px] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                3-Phase Roadmap ({course.modules.length} Lessons)
              </p>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer"
                aria-label="Collapse module menu"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>
            {momentumCard}
            {roadmapItems}
          </div>
        </motion.aside>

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
        {paywallState && (
          <PaywallUpgradeModal
            course={course}
            reason={paywallState.reason}
            lockedLessonNumber={paywallState.lockedLessonNumber}
            userId={userId}
            onClose={() => setPaywallState(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

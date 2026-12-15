'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Keyboard,
  Lightbulb,
  MessageSquare,
  PanelLeftOpen,
  Play,
  Sparkles,
  StickyNote,
  Terminal,
  X,
} from 'lucide-react';
import {
  AWSMD_EASE,
  SPRING_CRITICALLY_DAMPED,
  useDialogFocus,
  useSafeReducedMotion,
} from './FluidPrimitives';

interface WorkspaceOnboardingModalProps {
  courseTitle: string;
  firstLessonNumber: string;
  firstLessonTitle: string;
  totalModules: number;
  previewMode?: boolean;
  onClose: () => void;
}

interface OnboardingSlide {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
}

const TOTAL_SLIDES = 3;

export function WorkspaceOnboardingModal({
  courseTitle,
  firstLessonNumber,
  firstLessonTitle,
  totalModules,
  previewMode = false,
  onClose,
}: WorkspaceOnboardingModalProps) {
  const shouldReduceMotion = useSafeReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(dialogRef);

  const slides: OnboardingSlide[] = [
    {
      id: 'loop',
      eyebrow: `Inside ${courseTitle}`,
      title: `Welcome to Lesson ${firstLessonNumber}: Handbook · Quiz · Practice`,
      description: previewMode
        ? `Explore "${firstLessonTitle}" step by step—read the illustrated guide, test your solution in the workspace below, and pass the quick concept check freely.`
        : `Every lesson in this ${totalModules}-lesson course follows a focused loop: study the visual guide, pass the live workspace checks, and complete the concept quiz to unlock the next lesson.`,
    },
    {
      id: 'companion',
      eyebrow: 'Study Tools & Experimentation',
      title: 'Diagrams, Walkthroughs, Hints & Private Scratchpad',
      description:
        'Switch cleanly between Handbook guides, Notes, and Q&A. Need a nudge or want to test an idea safely? Load walkthrough examples, reveal graded Hints, or sketch inside the Scratchpad.',
    },
    {
      id: 'roadmap',
      eyebrow: 'Workspace Navigation & Speed',
      title: 'Jump Across Modules & Iterate With Keyboard Shortcuts',
      description:
        'Open the Modules button in the lesson bar anytime to inspect all 3 curriculum phases, check your progress percentage, and use built-in shortcuts to run code without leaving the editor.',
    },
  ];

  const currentSlide = slides[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOTAL_SLIDES - 1;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        setStepIndex((prev) => {
          if (prev >= TOTAL_SLIDES - 1) return prev;
          setDirection(1);
          return prev + 1;
        });
      } else if (e.key === 'ArrowLeft') {
        setStepIndex((prev) => {
          if (prev <= 0) return prev;
          setDirection(-1);
          return prev - 1;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const goToStep = (nextIndex: number) => {
    if (nextIndex === stepIndex || nextIndex < 0 || nextIndex >= TOTAL_SLIDES) return;
    setDirection(nextIndex > stepIndex ? 1 : -1);
    setStepIndex(nextIndex);
  };

  const handleNext = () => {
    if (isLast) {
      onClose();
      return;
    }
    setDirection(1);
    setStepIndex((prev) => Math.min(TOTAL_SLIDES - 1, prev + 1));
  };

  const handlePrev = () => {
    if (isFirst) return;
    setDirection(-1);
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: shouldReduceMotion ? 0.08 : 0.14, ease: AWSMD_EASE }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Subtle Apple-style frosted backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm"
      />

      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="workspace-onboarding-title"
        data-testid="workspace-onboarding-modal"
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.92 }}
        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.94 }}
        transition={
          shouldReduceMotion
            ? { duration: 0.08 }
            : SPRING_CRITICALLY_DAMPED
        }
        style={{ transformOrigin: 'top right' }}
        className="relative z-10 w-full max-w-[660px] max-h-[92dvh] flex flex-col rounded-2xl bg-white border border-slate-200 shadow-[0_28px_72px_rgba(15,23,42,0.22)] overflow-hidden"
      >
        {/* Top Modal Utility Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#0056D2] text-white flex items-center justify-center shrink-0 shadow-xs">
              <HelpCircle className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#0F172A]">
                Apex Classroom Guide
              </p>
              <p className="text-[11px] font-semibold text-[#5B6B82] font-mono tabular-nums">
                Step {stepIndex + 1} of {TOTAL_SLIDES}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              data-testid="onboarding-skip-btn"
              className="tactile-press min-h-[44px] px-3.5 py-2 rounded-full text-xs font-bold text-[#475569] hover:text-[#0F172A] hover:bg-slate-200/70 whitespace-nowrap cursor-pointer"
            >
              Skip Tour
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close classroom guide"
              data-testid="onboarding-close-btn"
              className="tactile-press min-w-[44px] min-h-[44px] p-2 rounded-xl bg-white border border-slate-200 text-[#475569] hover:text-[#0F172A] hover:border-[#0056D2] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Slide Body */}
        <div tabIndex={0} role="region" aria-label="Guide content" className="flex-1 overflow-y-auto px-5 sm:px-7 py-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentSlide.id}
              drag={shouldReduceMotion ? false : 'x'}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -55 || info.velocity.x < -320) {
                  if (!isLast) handleNext();
                } else if (info.offset.x > 55 || info.velocity.x > 320) {
                  if (!isFirst) handlePrev();
                }
              }}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * 24 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * -24 }
              }
              transition={
                shouldReduceMotion
                  ? { duration: 0.08 }
                  : { duration: 0.14, ease: AWSMD_EASE }
              }
              className="space-y-5 cursor-grab active:cursor-grabbing"
            >
              {/* Slide Schematic Card */}
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5">
                {stepIndex === 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-xl bg-white border border-[#0056D2]/30 p-3.5 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#0056D2] tabular-nums">
                          01
                        </span>
                        <BookOpen className="w-4 h-4 text-[#0056D2]" />
                      </div>
                      <p className="mt-2.5 text-xs font-extrabold text-[#0F172A]">
                        Handbook
                      </p>
                      <p className="mt-1 text-[11px] text-[#475569] leading-relaxed">
                        Clear visual diagrams &amp; real-world pitfalls.
                      </p>
                    </div>

                    <div className="rounded-xl bg-white border border-[#F2A900]/60 p-3.5 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#9A6700] tabular-nums">
                          02
                        </span>
                        <Terminal className="w-4 h-4 text-[#F2A900]" />
                      </div>
                      <p className="mt-2.5 text-xs font-extrabold text-[#0F172A]">
                        Practice
                      </p>
                      <p className="mt-1 text-[11px] text-[#475569] leading-relaxed">
                        Run live workspace tests with instant feedback.
                      </p>
                    </div>

                    <div className="rounded-xl bg-white border border-emerald-300/80 p-3.5 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-emerald-700 tabular-nums">
                          03
                        </span>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      </div>
                      <p className="mt-2.5 text-xs font-extrabold text-[#0F172A]">
                        Pass Quiz
                      </p>
                      <p className="mt-1 text-[11px] text-[#475569] leading-relaxed">
                        Confirm mastery and unlock the next lesson.
                      </p>
                    </div>
                  </div>
                )}

                {stepIndex === 1 && (
                  <div className="space-y-3">
                    {/* Mock Study Tabs Bar */}
                    <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-white border border-slate-200 p-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0056D2] text-white text-[11px] font-bold">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Handbook</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-[#334155] text-[11px] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#0056D2]" />
                        <span>Quiz</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-[#334155] text-[11px] font-semibold">
                        <StickyNote className="w-3.5 h-3.5 text-[#F2A900]" />
                        <span>Notes</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-[#334155] text-[11px] font-semibold">
                        <MessageSquare className="w-3.5 h-3.5 text-[#307FE2]" />
                        <span>Q&amp;A</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[#FFFBEB] border border-[#F2A900]/50 p-3.5">
                        <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A]">
                          <Lightbulb className="w-4 h-4 text-[#F2A900]" />
                          <span>Progressive Hints</span>
                        </div>
                        <p className="mt-1.5 text-[11px] text-[#475569] leading-relaxed">
                          Reveal one clue at a time—or load the lesson&apos;s interactive Walkthrough directly into the practice workspace.
                        </p>
                      </div>

                      <div className="rounded-xl bg-white border border-slate-200 p-3.5">
                        <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A]">
                          <Sparkles className="w-4 h-4 text-[#0056D2]" />
                          <span>Isolated Scratchpad</span>
                        </div>
                        <p className="mt-1.5 text-[11px] text-[#475569] leading-relaxed">
                          Prototype snippets safely without touching your graded exercise starter code.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {stepIndex === 2 && (
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-stretch">
                    <div className="sm:col-span-2 rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#0056D2]/25 text-[#0056D2] flex items-center justify-center shrink-0">
                          <PanelLeftOpen className="w-4 h-4" />
                        </span>
                        <div>
                          <p className="text-xs font-extrabold text-[#0F172A]">
                            Modules Button
                          </p>
                          <p className="font-mono text-[10px] font-bold text-[#0056D2] tabular-nums">
                            0/{totalModules} Unlocked
                          </p>
                        </div>
                      </div>
                      <p className="mt-2.5 text-[11px] text-[#475569] leading-relaxed">
                        Pinned to the left edge so your roadmap stays one tap away without shrinking the editor.
                      </p>
                    </div>

                    <div className="sm:col-span-3 rounded-xl bg-white border border-slate-200 p-3.5 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F172A]">
                        <Keyboard className="w-4 h-4 text-[#0056D2]" />
                        <span>Handy Workspace Shortcuts</span>
                      </div>
                      <div className="space-y-1.5 text-[11px]">
                        <div className="flex items-center justify-between gap-3 py-1 border-b border-slate-100">
                          <span className="text-[#475569] font-medium">Run &amp; verify code</span>
                          <kbd className="rounded-md bg-[#F8FAFC] border border-slate-300 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0F172A] whitespace-nowrap">
                            Ctrl / ⌘ + Enter
                          </kbd>
                        </div>
                        <div className="flex items-center justify-between gap-3 py-1 border-b border-slate-100">
                          <span className="text-[#475569] font-medium">Toggle hint / scratchpad</span>
                          <kbd className="rounded-md bg-[#F8FAFC] border border-slate-300 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0F172A] whitespace-nowrap">
                            Alt + H / Alt + S
                          </kbd>
                        </div>
                        <div className="flex items-center justify-between gap-3 pt-1">
                          <span className="text-[#475569] font-medium">Open shortcut cheat sheet</span>
                          <kbd className="rounded-md bg-[#F8FAFC] border border-slate-300 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0F172A] whitespace-nowrap">
                            ?
                          </kbd>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Copy Section */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#0056D2]">
                  {currentSlide.eyebrow}
                </p>
                <h2
                  id="workspace-onboarding-title"
                  className="mt-1.5 text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A] leading-snug"
                >
                  {currentSlide.title}
                </h2>
                <p className="mt-2.5 text-sm text-[#475569] leading-relaxed">
                  {currentSlide.description}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Modal Footer Carousel Controls */}
        <div className="px-5 sm:px-6 py-4 bg-[#F8FAFC] border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {/* Interactive Step Indicators */}
          <div className="flex items-center" role="group" aria-label="Onboarding steps">
            {slides.map((slide, idx) => {
              const active = idx === stepIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  aria-current={active ? 'step' : undefined}
                  aria-label={`Go to step ${idx + 1} of ${TOTAL_SLIDES}`}
                  onClick={() => goToStep(idx)}
                  className="relative flex h-11 w-11 items-center justify-center cursor-pointer"
                >
                  <span
                    className={`relative block h-2.5 rounded-full transition-colors ${
                      active ? 'w-7 bg-slate-200' : 'w-2.5 bg-slate-300'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="onboarding-active-pill"
                        transition={SPRING_CRITICALLY_DAMPED}
                        className="absolute inset-0 rounded-full bg-[#0056D2]"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Back / Next / Finish CTA Buttons */}
          <div className="flex items-center gap-2.5 ml-auto">
            {!isFirst && (
              <button
                type="button"
                onClick={handlePrev}
                data-testid="onboarding-prev-btn"
                className="tactile-press inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-[#334155] whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}

            {isLast ? (
              <button
                type="button"
                onClick={handleNext}
                data-testid="onboarding-finish-btn"
                className="tactile-press squash-cta inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap cursor-pointer shadow-sm"
              >
                <Play className="w-3.5 h-3.5 fill-[#F2A900] text-[#F2A900]" />
                <span>Start Building</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                data-testid="onboarding-next-btn"
                className="tactile-press squash-cta inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap cursor-pointer shadow-sm"
              >
                <span>Next Step</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

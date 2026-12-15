'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  ClipboardCheck,
  Play,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { Course, ScaffoldingMode } from '@/lib/curriculum-types';
import { COURSE_CAREER_OUTCOMES } from '@/lib/career-outcomes';
import { getCourseThumbnail } from '@/lib/course-assets';
import { LEVEL_DESCRIPTIONS, courseDurationMinutes, formatDurationLong } from '@/lib/course-metrics';
import { FREE_TIER_SUMMARY, PRICING_PLANS, formatPlanPrice } from '@/lib/pricing';
import { InlineMarkdown } from './InlineMarkdown';
import type { EnrollmentRecord } from '@/lib/storage';
import { CourseCoverImage } from './CourseCoverImage';
import { FluidSheet, RollingNumber, SPRING_SNAPPY } from './FluidPrimitives';

interface CourseDetailModalProps {
  course: Course;
  enrollment?: EnrollmentRecord;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  isAuthenticated: boolean;
  onClose: () => void;
  onEnrollAndOpen: (course: Course) => void;
  onPreviewCourse: (course: Course) => void;
}

const MODE_META: Record<ScaffoldingMode, { label: string; icon: React.ReactNode }> = {
  sandbox: { label: 'Interactive coding practice workspace', icon: <Code2 className="w-4 h-4" /> },
  deliverable: { label: 'Guided worksheet exercise', icon: <ShieldAlert className="w-4 h-4" /> },
  rubric: { label: 'Final project & portfolio', icon: <ClipboardCheck className="w-4 h-4" /> },
};

export function CourseDetailModal({
  course,
  enrollment,
  isBookmarked = false,
  onToggleBookmark,
  isAuthenticated,
  onClose,
  onEnrollAndOpen,
  onPreviewCourse,
}: CourseDetailModalProps) {
  const [expandedModuleId, setExpandedModuleId] = useState<string>(course.modules[0]?.id ?? '');
  const [expandedPhaseIdx, setExpandedPhaseIdx] = useState<number>(0);
  const [showAllOutcomes, setShowAllOutcomes] = useState(false);
  const thumb = getCourseThumbnail(course);
  const outcome = COURSE_CAREER_OUTCOMES[course.id];

  const completedCount = enrollment
    ? Object.values(enrollment.modules).filter((m) => m.completed).length
    : 0;

  const visibleOutcomes = showAllOutcomes ? course.outcomes : course.outcomes.slice(0, 4);

  const phases = [
    {
      title: 'Phase 1: Basics · Lessons 1–4',
      modules: course.modules.slice(0, 4),
    },
    {
      title: 'Phase 2: Core skills & applied practice · Lessons 5–8',
      modules: course.modules.slice(4, 8),
    },
    {
      title: 'Phase 3: Bringing it together & final project · Lessons 9–12',
      modules: course.modules.slice(8),
    },
  ].filter((phase) => phase.modules.length > 0);

  return (
    <FluidSheet
      onClose={onClose}
      ariaLabelledBy="course-detail-title"
      maxWidthClass="max-w-4xl"
    >
      {/* Top Swipeable Daylight Header Band */}
      <div className="px-6 pb-6 pt-3 sm:px-8 sm:pb-7 border-b border-slate-200 bg-[#F8FAFC]">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0056D2]">
              <span>{course.track}</span>
              <span aria-hidden="true">·</span>
              <span>{course.level}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatDurationLong(courseDurationMinutes(course))}</span>
              <span aria-hidden="true">·</span>
              <span>{course.modules.length} lessons</span>
            </div>

            <h2
              id="course-detail-title"
              className="mt-2.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] leading-tight text-[#0F172A]"
            >
              {course.title}
            </h2>

            <p className="mt-2 text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
              <InlineMarkdown text={course.subtitle} />
            </p>
            <p className="mt-2 text-xs text-[#475569] leading-relaxed">
              <strong className="text-[#0F172A]">Level: {course.level}.</strong>{' '}
              {LEVEL_DESCRIPTIONS[course.level]}
            </p>
            <p data-testid="course-detail-price" className="mt-3 text-sm text-[#334155] leading-relaxed">
              <strong className="text-[#0F172A]">
                {formatPlanPrice(PRICING_PLANS.single_course, 'AED')} (
                {formatPlanPrice(PRICING_PLANS.single_course, 'USD')})
              </strong>{' '}
              one payment for this course for life, or Apex Plus{' '}
              {formatPlanPrice(PRICING_PLANS.pro_monthly, 'AED')} (
              {formatPlanPrice(PRICING_PLANS.pro_monthly, 'USD')}) for 31 days for all 14
              courses. Start with a 7-day free trial (free account, no card upfront);
              it expires with no charge and paid access does not auto-renew.{' '}
              {FREE_TIER_SUMMARY}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#475569]">
              <span>
                Offered by <strong className="text-[#0F172A]">Apex Academy</strong>
              </span>
              {outcome && (
                <span className="text-[#0056D2] font-semibold">
                  Target Role: {outcome.roleTitle}
                </span>
              )}
              <Link
                href={`/courses/${course.slug}`}
                onClick={onClose}
                className="font-semibold text-[#0056D2] underline underline-offset-2 hover:text-[#0041A3]"
              >
                Full Course Page
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onToggleBookmark && (
              <button
                type="button"
                onClick={onToggleBookmark}
                aria-pressed={isBookmarked}
                aria-label={isBookmarked ? 'Remove saved bookmark' : 'Save course bookmark'}
                className={`tactile-press w-11 h-11 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                  isBookmarked
                    ? 'bg-[#FFFBEB] border-[#F2A900] text-[#92400E]'
                    : 'bg-white hover:bg-slate-100 border-slate-200 text-[#475569]'
                }`}
              >
                <Bookmark
                  className={`w-4 h-4 ${isBookmarked ? 'fill-[#D97706] text-[#D97706]' : ''}`}
                />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="tactile-press w-11 h-11 rounded-full bg-slate-200/70 hover:bg-slate-200 text-[#0F172A] flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Close course syllabus"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Content Body */}
      <div data-sheet-body className="bg-white text-[#0F172A] p-6 sm:p-8 overflow-y-auto space-y-8 flex-1">
        {/* Final project Preview Banner */}
        <div className="grid md:grid-cols-12 gap-6 items-stretch bg-[#F8FAFC] rounded-2xl p-5 border border-slate-200">
          <Link
            href={`/courses/${course.slug}`}
            onClick={onClose}
            className="group md:col-span-5 relative aspect-[4/3] rounded-xl overflow-hidden bg-[#0056D2] block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2A900]"
          >
            <CourseCoverImage
              src={thumb}
              alt={course.title}
              decorative
              courseId={course.id}
              track={course.track}
              sizes="(max-width: 768px) 100vw, 320px"
            />
            <span className="sr-only">{course.title} course page</span>
          </Link>

          <div className="md:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                <Award className="w-4 h-4 text-[#F2A900]" />
                <span>What you will build</span>
              </div>
              <h3 className="mt-1.5 text-xl font-extrabold tracking-[-0.015em] text-[#0F172A]">
                {course.capstoneTitle}
              </h3>
              <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                <InlineMarkdown text={course.capstoneSummary} />
              </p>
            </div>

            <ul className="mt-4 grid sm:grid-cols-2 gap-2 text-xs text-[#334155]">
              {course.capstoneDeliverables.slice(0, 4).map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0056D2] mt-0.5 shrink-0" />
                  <span><InlineMarkdown text={item} /></span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Learning Outcomes (Miller's Law chunked to 4 upfront) */}
        <div>
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-base font-extrabold text-[#0F172A]">
              Core Skills Verified
            </h3>
            {course.outcomes.length > 4 && (
              <button
                type="button"
                onClick={() => setShowAllOutcomes((prev) => !prev)}
                className="text-xs font-bold text-[#0056D2] hover:text-[#0041A3] cursor-pointer min-h-[44px] px-2"
              >
                {showAllOutcomes ? 'Show fewer' : `+ ${course.outcomes.length - 4} more outcomes`}
              </button>
            )}
          </div>
          <div className="mt-3 grid sm:grid-cols-2 gap-3">
            {visibleOutcomes.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 text-sm text-[#334155]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#F2A900] mt-0.5 shrink-0" />
                <span><InlineMarkdown text={item} /></span>
              </div>
            ))}
          </div>
        </div>

        {/* 12-Lesson 3-Phase Syllabus Accordion (Miller's & Hick's Law) */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-base font-extrabold text-[#0F172A]">
              12-Lesson Piece-by-Piece Syllabus
            </h3>
            <span className="text-xs font-medium text-[#5B6B82]">
              3 progressive phases · Expand any phase to inspect lessons
            </span>
          </div>

          <div className="space-y-3">
            {phases.map((phase, phaseIdx) => {
              const isPhaseOpen = expandedPhaseIdx === phaseIdx;
              const phaseDone = phase.modules.filter((m) =>
                Boolean(enrollment?.modules[m.id]?.completed)
              ).length;

              return (
                <div
                  key={phase.title}
                  className="border border-slate-200 rounded-2xl overflow-hidden bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedPhaseIdx(isPhaseOpen ? -1 : phaseIdx)}
                    aria-expanded={isPhaseOpen}
                    className="tactile-press w-full min-h-[48px] px-5 py-3 bg-[#F8FAFC] hover:bg-slate-100/80 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                        {phase.title}
                      </p>
                      <p className="text-xs text-[#5B6B82] mt-0.5 truncate">
                        {phase.modules[0]?.scaffoldingStage} · {phase.modules.length} lessons
                        {enrollment ? ` · ${phaseDone}/${phase.modules.length} verified` : ''}
                      </p>
                    </div>
                    <motion.span
                      animate={{ rotate: isPhaseOpen ? 180 : 0 }}
                      transition={SPRING_SNAPPY}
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
                        transition={SPRING_SNAPPY}
                        className="overflow-hidden divide-y divide-slate-200 border-t border-slate-200"
                      >
                        {phase.modules.map((mod) => {
                          const isOpen = expandedModuleId === mod.id;
                          const isDone = Boolean(enrollment?.modules[mod.id]?.completed);
                          const modeMeta = MODE_META[mod.mode];

                          return (
                            <div key={mod.id} className="bg-white">
                              <button
                                type="button"
                                onClick={() => setExpandedModuleId(isOpen ? '' : mod.id)}
                                className="tactile-press w-full min-h-[48px] px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 cursor-pointer"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <span
                                    className={`w-8 h-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                                      isDone
                                        ? 'bg-[#0056D2] text-white'
                                        : 'bg-[#EFF6FF] text-[#0056D2]'
                                    }`}
                                  >
                                    {mod.number}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-[#0F172A] truncate">
                                      {mod.title}
                                    </p>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#5B6B82]">
                                      <span><InlineMarkdown text={mod.handbook?.puzzlePiece ?? mod.scaffoldingStage} /></span>
                                      <span aria-hidden="true">·</span>
                                      <span>{modeMeta.label}</span>
                                      <span aria-hidden="true">·</span>
                                      <span className="inline-flex items-center gap-1 tabular-nums">
                                        <Clock className="w-3 h-3" />
                                        {mod.durationMinutes} min
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                  {isDone && (
                                    <span className="text-xs font-bold text-[#0056D2]">
                                      Verified
                                    </span>
                                  )}
                                  <motion.span
                                    animate={{ rotate: isOpen ? 180 : 0 }}
                                    transition={SPRING_SNAPPY}
                                    className="text-[#5B6B82]"
                                  >
                                    <ChevronDown className="w-4 h-4" />
                                  </motion.span>
                                </div>
                              </button>

                              <AnimatePresence initial={false}>
                                {isOpen && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={SPRING_SNAPPY}
                                    className="overflow-hidden"
                                  >
                                    <div className="px-5 pb-5 pt-2.5 bg-slate-50/70 border-t border-slate-100 text-sm text-[#334155] space-y-3">
                                      <p className="leading-relaxed"><InlineMarkdown text={mod.lessonSummary} /></p>
                                      <div className="pt-2">
                                        <p className="text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                                          Lesson Goal: <InlineMarkdown text={mod.deliverableTitle} />
                                        </p>
                                        <ul className="mt-2 space-y-1 text-xs">
                                          {mod.acceptanceCriteria.map((ac) => (
                                            <li key={ac} className="flex items-start gap-2">
                                              <CheckCircle2 className="w-3.5 h-3.5 text-[#0056D2] mt-0.5 shrink-0" />
                                              <span><InlineMarkdown text={ac} /></span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sticky Modal Action Footer */}
      <div className="px-6 sm:px-8 py-4 bg-slate-50/95 backdrop-blur-md border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
        <div className="text-xs text-[#475569]">
          {enrollment ? (
            <span className="tabular-nums">
              Enrolled · <strong className="text-[#0F172A]"><RollingNumber value={completedCount} /> of {course.modules.length}</strong> lessons verified
            </span>
          ) : !isAuthenticated ? (
            <span>
              {FREE_TIER_SUMMARY}
            </span>
          ) : (
            <span>
              Includes an illustrated guide, a practice workspace in your browser, and a verified certificate
            </span>
          )}
        </div>

        <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center gap-2.5 shrink-0">
          {!enrollment && !isAuthenticated ? (
            <>
              <Link
                href={`/signin?enroll=${encodeURIComponent(course.id)}`}
                onClick={onClose}
                className="tactile-press w-full sm:w-auto inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-full border border-slate-300 bg-white text-[#0F172A] hover:border-[#0056D2] hover:text-[#0056D2] font-bold text-xs whitespace-nowrap transition-colors"
              >
                Sign In to Sync All 12
              </Link>
              <button
                type="button"
                onClick={() => onPreviewCourse(course)}
                className="tactile-press squash-cta w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer shadow-[0_8px_22px_rgba(0,86,210,0.24)]"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Try Lesson 1 Free</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onEnrollAndOpen(course)}
              className="tactile-press squash-cta w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer shadow-[0_8px_22px_rgba(0,86,210,0.24)]"
            >
              <span>
                {enrollment ? 'Open Course Workspace' : 'Enroll & Launch Workspace'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </FluidSheet>
  );
}

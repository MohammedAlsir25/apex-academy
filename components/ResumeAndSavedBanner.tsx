'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Bookmark, BookmarkCheck, Play, Sparkles } from 'lucide-react';
import { getCourseSummaryById } from '@/lib/catalog-index';
import type { CourseSummary } from '@/lib/curriculum-types';
import { computeAcademyEndowment } from '@/lib/marketing-principles';
import { courseDurationMinutes, formatDuration } from '@/lib/course-metrics';
import type { CertificateRecord, EnrollmentRecord } from '@/lib/storage';
import { RollingNumber, ScrollReveal } from './FluidPrimitives';

interface ResumeAndSavedBannerProps {
  enrollments: Record<string, EnrollmentRecord>;
  certificates: Record<string, CertificateRecord>;
  bookmarkedCourseIds: string[];
  learnerName?: string | null;
  isAuthenticated: boolean;
  loadingCourseId?: string | null;
  onResumeCourse: (course: CourseSummary) => void;
  onPreviewCourse: (course: CourseSummary) => void;
  onToggleBookmark: (courseId: string) => void;
  onJumpToSavedCatalog?: () => void;
}

export function ResumeAndSavedBanner({
  enrollments,
  certificates,
  bookmarkedCourseIds,
  learnerName,
  isAuthenticated,
  loadingCourseId,
  onResumeCourse,
  onPreviewCourse,
  onToggleBookmark,
  onJumpToSavedCatalog,
}: ResumeAndSavedBannerProps) {
  const endowment = computeAcademyEndowment(
    enrollments,
    certificates,
    bookmarkedCourseIds,
    learnerName
  );
  const activeEnrolledItems = Object.values(enrollments)
    .map((enr) => {
      const course = getCourseSummaryById(enr.courseId);
      if (!course) return null;
      const completedCount = Object.values(enr.modules).filter((m) => m.completed).length;
      const isCertified = Boolean(certificates[course.id]);
      const nextModuleIndex = Math.min(
        course.modulesMeta.length - 1,
        Math.max(0, enr.currentModuleIndex ?? completedCount)
      );
      const nextModule =
        course.modulesMeta.find((m) => !enr.modules[m.id]?.completed) ??
        course.modulesMeta[nextModuleIndex] ??
        course.modulesMeta[0];
      return {
        course,
        enrollment: enr,
        completedCount,
        isCertified,
        nextModule,
        pct: Math.round((completedCount / Math.max(1, course.moduleCount)) * 100),
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .sort((a, b) => {
      if (a.isCertified !== b.isCertified) return a.isCertified ? 1 : -1;
      return b.enrollment.enrolledAt.localeCompare(a.enrollment.enrolledAt);
    });

  const primaryResume = activeEnrolledItems[0] ?? null;

  const bookmarkedCourses = bookmarkedCourseIds
    .map((id) => getCourseSummaryById(id))
    .filter((c): c is CourseSummary => Boolean(c))
    .filter((c) => c.id !== primaryResume?.course.id);

  if (!primaryResume && bookmarkedCourses.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Continue learning and saved courses"
      data-testid="resume-saved-banner"
      className="bg-white border-b border-slate-200 py-8"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <ScrollReveal yOffset={10}>
          <div className="grid lg:grid-cols-12 gap-5 items-stretch">
            {primaryResume && (
              <div
                className={`${
                  bookmarkedCourses.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
                } rounded-2xl bg-[#F8FAFC] border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-[0_6px_20px_rgba(15,23,42,0.04)]`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                    <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
                      <path
                        className="text-slate-200"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-[#0056D2]"
                        strokeDasharray={`${primaryResume.pct}, 100`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <span className="absolute text-xs font-extrabold tabular-nums text-[#0F172A]">
                      <RollingNumber value={primaryResume.pct} suffix="%" duration={0.5} />
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#0056D2] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#F2A900] shrink-0" />
                      <span>
                        {primaryResume.isCertified ? 'Completed Final project' : 'Continue Learning'}
                      </span>
                    </p>
                    <h2 className="mt-1 text-base sm:text-lg font-extrabold text-[#0F172A] truncate">
                      {primaryResume.course.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#475569] truncate tabular-nums">
                      {primaryResume.completedCount}/{primaryResume.course.moduleCount} Lessons Verified
                      {primaryResume.nextModule
                        ? ` · Next: ${primaryResume.nextModule.number}. ${primaryResume.nextModule.title}`
                        : ''}
                    </p>
                    <p
                      data-testid="banner-endowment-assets"
                      className="mt-1.5 text-[11px] font-semibold text-[#0056D2] truncate tabular-nums"
                    >
                      Your draft assets:{' '}
                      <RollingNumber value={endowment.completedLessons} duration={0.4} /> verified{' '}
                      {endowment.completedLessons === 1 ? 'lesson' : 'lessons'} ·{' '}
                      <RollingNumber value={endowment.savedCodeLines} duration={0.45} /> saved code{' '}
                      {endowment.savedCodeLines === 1 ? 'line' : 'lines'} · Certificate reserved for{' '}
                      <span className="text-[#0F172A]">{endowment.recipientName}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <Link
                    href={`/courses/${primaryResume.course.slug}`}
                    className="tactile-press min-h-[44px] inline-flex items-center px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:border-[#0056D2] text-xs font-bold text-[#334155] hover:text-[#0056D2] whitespace-nowrap transition-colors"
                  >
                    Syllabus
                  </Link>
                  <button
                    type="button"
                    disabled={loadingCourseId === primaryResume.course.id}
                    onClick={() => onResumeCourse(primaryResume.course)}
                    className="squash-cta min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap cursor-pointer shadow-[0_8px_22px_rgba(0,86,210,0.22)] disabled:opacity-60"
                  >
                    <span>
                      {loadingCourseId === primaryResume.course.id
                        ? 'Opening...'
                        : primaryResume.isCertified
                          ? 'Review Workspace'
                          : 'Resume Lesson'}
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {bookmarkedCourses.length > 0 && (
              <div
                className={`${
                  primaryResume ? 'lg:col-span-5' : 'lg:col-span-12'
                } rounded-2xl bg-[#F8FAFC] border border-slate-200 p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[0_6px_20px_rgba(15,23,42,0.04)]`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BookmarkCheck className="w-4 h-4 text-[#F2A900] shrink-0" />
                    <h2 className="text-sm font-extrabold text-[#0F172A]">
                      Saved Courses ({bookmarkedCourseIds.length})
                    </h2>
                  </div>

                  {onJumpToSavedCatalog && (
                    <button
                      type="button"
                      onClick={onJumpToSavedCatalog}
                      className="text-xs font-bold text-[#0056D2] hover:text-[#0041A3] cursor-pointer whitespace-nowrap"
                    >
                      Filter in Catalog →
                    </button>
                  )}
                </div>

                <div
                  className={`grid gap-2.5 ${
                    !primaryResume && bookmarkedCourses.length > 1
                      ? 'sm:grid-cols-2 lg:grid-cols-3'
                      : 'grid-cols-1'
                  }`}
                >
                  {bookmarkedCourses.slice(0, primaryResume ? 2 : 3).map((course) => {
                    const isEnrolled = Boolean(enrollments[course.id]);
                    const isLoading = loadingCourseId === course.id;
                    return (
                      <div
                        key={course.id}
                        className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <Link
                            href={`/courses/${course.slug}`}
                            className="text-xs font-extrabold text-[#0F172A] hover:text-[#0056D2] truncate block"
                          >
                            {course.title}
                          </Link>
                          <p className="text-[11px] text-[#5B6B82] truncate tabular-nums">
                            {course.level} · {formatDuration(courseDurationMinutes(course))} · {course.moduleCount} Lessons
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onToggleBookmark(course.id)}
                            aria-label={`Remove ${course.title} from saved courses`}
                            className="w-9 h-9 rounded-lg border border-slate-200 hover:border-slate-300 bg-[#F8FAFC] text-[#B45309] flex items-center justify-center cursor-pointer"
                          >
                            <Bookmark className="w-3.5 h-3.5 fill-[#F2A900] text-[#F2A900]" />
                          </button>

                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={() =>
                              isEnrolled ? onResumeCourse(course) : onPreviewCourse(course)
                            }
                            className="tactile-press min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-[11px] font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>
                              {isLoading
                                ? 'Loading...'
                                : isEnrolled
                                  ? 'Resume'
                                  : isAuthenticated
                                    ? 'Start'
                                    : 'Try L1'}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

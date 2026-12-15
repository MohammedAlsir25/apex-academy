'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { getCourseSummaryById } from '@/lib/catalog-index';
import type { CourseSummary } from '@/lib/curriculum-types';
import { getCourseThumbnail } from '@/lib/course-assets';
import { CourseCoverImage } from './CourseCoverImage';
import {
  CAREER_ROLES,
  ECOSYSTEM_BENCHMARKS,
} from '@/lib/career-outcomes';
import {
  ScrollReveal,
  SPRING_CRITICALLY_DAMPED,
  SPRING_SNAPPY,
  useSafeReducedMotion,
} from './FluidPrimitives';

interface TrustAndRoleMatcherProps {
  bookmarkedCourseIds?: string[];
  onToggleBookmark?: (courseId: string) => void;
  onPreviewCourse: (course: CourseSummary) => void;
  onSelectCourse?: (course: CourseSummary) => void;
}

export function TrustAndRoleMatcher({
  bookmarkedCourseIds = [],
  onToggleBookmark,
  onPreviewCourse,
  onSelectCourse,
}: TrustAndRoleMatcherProps) {
  const router = useRouter();
  const prefersReducedMotion = useSafeReducedMotion();
  const [selectedRoleId, setSelectedRoleId] = useState<string>(CAREER_ROLES[0].id);
  const [showAllRoles, setShowAllRoles] = useState(false);
  const courseListRef = useRef<HTMLDivElement | null>(null);
  const cardDragOriginRef = useRef<{ x: number; y: number } | null>(null);

  const visibleRoles = showAllRoles ? CAREER_ROLES : CAREER_ROLES.slice(0, 4);

  const activeRole =
    CAREER_ROLES.find((role) => role.id === selectedRoleId) ?? CAREER_ROLES[0];

  const matchedCourses = activeRole.courseIds
    .map((id) => getCourseSummaryById(id))
    .filter((course): course is CourseSummary => Boolean(course));

  useEffect(() => {
    courseListRef.current?.scrollTo({ left: 0, behavior: 'auto' });
  }, [selectedRoleId]);

  const scrollCourses = (direction: -1 | 1) => {
    const el = courseListRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * 272,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      {/* Clean 4-Unit Ecosystem Benchmark Strip (Miller's Law) */}
      <section
        aria-label="Academy Learning Ecosystem"
        className="bg-white border-y border-slate-200 py-5"
      >
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.06em] text-[#0056D2] shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#F2A900] shrink-0" />
              <span>Industry-Aligned Capstone Standards</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1 lg:max-w-3xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              {ECOSYSTEM_BENCHMARKS.slice(0, 4).map((item) => (
                <div
                  key={item.label}
                  className="pt-2 sm:pt-0 sm:pl-4 first:pt-0 first:pl-0 flex flex-col justify-center"
                >
                  <span className="text-xs font-bold text-[#0F172A] leading-tight">
                    {item.label}
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B] mt-0.5">
                    {item.detail}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Career Role Matcher */}
      <section id="role-matcher" className="py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6">
          <ScrollReveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
                  Career Track Matcher
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0F172A] text-balance">
                  Choose your target role, see the exact capstones
                </h2>
                <p className="mt-3 text-base text-[#475569] leading-relaxed">
                  Select a target career role below to inspect the core technical competencies, completion timeline, and exact project courses in each track.
                </p>
              </div>

              <Link
                href="/courses"
                className="tactile-press inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-[#0F172A] text-xs font-bold whitespace-nowrap self-start lg:self-auto shadow-xs"
              >
                <span>Browse All 14 Courses</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#0056D2]" />
              </Link>
            </div>
          </ScrollReveal>

          {/* Role Switcher Tabs with Hick's Law Progressive Disclosure (4 Primary Roles + Reveal) */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Target career roles"
            >
              {visibleRoles.map((role) => {
                const active = role.id === selectedRoleId;
                return (
                  <button
                    key={role.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedRoleId(role.id)}
                    className={`tactile-press relative min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                      active
                        ? 'bg-[#0056D2] border-[#0056D2] text-white shadow-[0_6px_16px_rgba(0,86,210,0.22)]'
                        : 'bg-white text-[#0F172A] hover:text-[#0056D2] border-slate-300 hover:border-[#0056D2]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="role-matcher-pill"
                        transition={SPRING_CRITICALLY_DAMPED}
                        className="absolute inset-0 rounded-[11px] bg-[#0056D2]"
                      />
                    )}
                    <span className="relative z-10">{role.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {CAREER_ROLES.length > 4 && (
              <button
                type="button"
                onClick={() => setShowAllRoles((prev) => !prev)}
                className="tactile-press min-h-[44px] px-3.5 py-2 rounded-xl border border-dashed border-slate-300 hover:border-[#0056D2] text-xs font-semibold text-[#0056D2] bg-white/70 hover:bg-white cursor-pointer whitespace-nowrap shrink-0"
              >
                {showAllRoles
                  ? 'Show Top 4'
                  : `+ ${CAREER_ROLES.length - 4} More Roles`}
              </button>
            )}
          </div>

          {/* Role Profile + Matched Courses Stage */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeRole.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={SPRING_SNAPPY}
              className="grid lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left Career Outcomes Summary Card */}
              <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-7 shadow-[0_12px_32px_rgba(15,23,42,0.05)]">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0056D2] uppercase tracking-[0.05em]">
                    <Briefcase className="w-4 h-4 shrink-0" />
                    <span>{activeRole.roleTitle}</span>
                  </span>
                  <span className="text-xs font-bold text-[#475569] tabular-nums">
                    {matchedCourses.length} Courses
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-extrabold tracking-[-0.015em] leading-snug text-[#0F172A]">
                  {activeRole.headline}
                </h3>

                <p className="mt-3 text-sm text-[#475569] leading-relaxed">
                  {activeRole.summary}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 pt-5 border-t border-slate-100">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#475569]">
                      <Layers className="w-3.5 h-3.5 text-[#0056D2]" />
                      <span>Curriculum Focus</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-[#0F172A]">
                      {activeRole.focusArea}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#475569]">
                      <Clock className="w-3.5 h-3.5 text-[#F2A900]" />
                      <span>Timeline</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-[#0F172A]">
                      {activeRole.completionTimeline}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-5 border-t border-slate-100">
                  <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#64748B] mb-1.5">
                    Verified Capstone Competencies
                  </p>
                  <p className="text-xs font-semibold text-[#0F172A] leading-relaxed">
                    {activeRole.keySkills.join(' · ')}
                  </p>
                </div>
              </div>

              {/* Right Matched Course Sequence */}
              <div className="lg:col-span-7">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#475569]">
                    Recommended Sequence ({matchedCourses.length} Capstone Courses)
                  </p>

                  {matchedCourses.length > 1 && (
                    <div className="flex md:hidden items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => scrollCourses(-1)}
                        aria-label="Scroll recommended courses left"
                        className="w-8 h-8 rounded-full bg-white border border-slate-200 text-[#0F172A] flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollCourses(1)}
                        aria-label="Scroll recommended courses right"
                        className="w-8 h-8 rounded-full bg-white border border-slate-200 text-[#0F172A] flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div
                  ref={courseListRef}
                  className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-6 px-6 gap-4 pb-2 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4"
                >
                  {matchedCourses.map((course, idx) => {
                    const thumb = getCourseThumbnail(course);
                    const isBookmarked = bookmarkedCourseIds.includes(course.id);
                    return (
                      <motion.article
                        key={course.id}
                        tabIndex={0}
                        role="link"
                        aria-label={`Open ${course.title} course`}
                        data-testid={`role-course-card-${course.id}`}
                        whileHover={{ y: -4 }}
                        transition={SPRING_CRITICALLY_DAMPED}
                        onPointerDown={(e) => {
                          cardDragOriginRef.current = { x: e.clientX, y: e.clientY };
                        }}
                        onClick={(e) => {
                          const targetEl = e.target as HTMLElement | null;
                          if (targetEl?.closest('button, a')) return;
                          const origin = cardDragOriginRef.current;
                          cardDragOriginRef.current = null;
                          if (
                            origin &&
                            Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 8
                          ) {
                            return;
                          }
                          router.push(`/courses/${course.slug}`);
                        }}
                        onKeyDown={(e) => {
                          if (e.target !== e.currentTarget) return;
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            router.push(`/courses/${course.slug}`);
                          }
                        }}
                        className="shrink-0 snap-start w-[72vw] max-w-[260px] md:w-auto rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between shadow-[0_8px_24px_rgba(15,23,42,0.05)] hover:shadow-[0_14px_32px_rgba(0,86,210,0.12)] hover:border-[#0056D2]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0056D2] transition-all cursor-pointer"
                      >
                        <div>
                          <div className="relative h-32 w-full bg-gradient-to-br from-[#00205B] to-[#0056D2] overflow-hidden">
                            <Link
                              href={`/courses/${course.slug}`}
                              className="group/thumb relative block h-full w-full"
                            >
                              <CourseCoverImage
                                src={thumb}
                                alt={course.title}
                                track={course.track}
                                sizes="(max-width: 768px) 260px, 240px"
                                className="object-cover transition-transform duration-300 group-hover/thumb:scale-[1.04]"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#00153D]/60 via-transparent to-transparent" />
                            </Link>

                            {onToggleBookmark && (
                              <button
                                type="button"
                                onClick={() => onToggleBookmark(course.id)}
                                aria-pressed={isBookmarked}
                                aria-label={
                                  isBookmarked
                                    ? `Remove ${course.title} from saved courses`
                                    : `Save ${course.title} to bookmarks`
                                }
                                className={`tactile-press absolute top-2.5 left-2.5 w-9 h-9 rounded-full flex items-center justify-center border shadow-xs cursor-pointer transition-colors ${
                                  isBookmarked
                                    ? 'bg-[#FFFBEB] border-[#F2A900] text-[#B45309]'
                                    : 'bg-white/90 hover:bg-white border-slate-200 text-[#334155]'
                                }`}
                              >
                                <Bookmark
                                  className={`w-3.5 h-3.5 ${
                                    isBookmarked ? 'fill-[#F2A900] text-[#F2A900]' : ''
                                  }`}
                                />
                              </button>
                            )}
                          </div>

                          <div className="p-4">
                            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#475569]">
                              <span className="text-[#0056D2]">
                                Step 0{idx + 1} · {course.level}
                              </span>
                              <span className="text-[#475569] tabular-nums">
                                {course.durationHours}h
                              </span>
                            </div>

                            <h4 className="mt-1.5 text-sm font-extrabold text-[#0F172A] leading-snug line-clamp-2">
                              <Link
                                href={`/courses/${course.slug}`}
                                className="hover:text-[#0056D2] transition-colors"
                              >
                                {course.title}
                              </Link>
                            </h4>

                            <p className="mt-1.5 text-xs text-[#64748B] line-clamp-2">
                              Capstone: <span className="font-semibold text-[#334155]">{course.capstoneTitle}</span>
                            </p>
                          </div>
                        </div>

                        <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                          {onSelectCourse ? (
                            <button
                              type="button"
                              onClick={() => onSelectCourse(course)}
                              className="min-h-[40px] px-1 text-xs font-bold text-[#475569] hover:text-[#0056D2] cursor-pointer transition-colors"
                            >
                              Syllabus
                            </button>
                          ) : (
                            <Link
                              href={`/courses/${course.slug}`}
                              className="min-h-[40px] inline-flex items-center px-1 text-xs font-bold text-[#475569] hover:text-[#0056D2]"
                            >
                              Syllabus
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => onPreviewCourse(course)}
                            className="tactile-press min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Try Lesson 1</span>
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}

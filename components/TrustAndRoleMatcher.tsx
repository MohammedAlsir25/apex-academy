'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Play,
  ShieldCheck,
  Star,
  TrendingUp,
} from 'lucide-react';
import { getCourseById, type Course } from '@/lib/curriculum';
import { getCourseThumbnail } from '@/lib/course-assets';
import {
  CAREER_ROLES,
  ECOSYSTEM_BENCHMARKS,
} from '@/lib/career-outcomes';
import { SPRING_CRITICALLY_DAMPED, SPRING_SNAPPY } from './FluidPrimitives';

interface TrustAndRoleMatcherProps {
  onPreviewCourse: (course: Course) => void;
  onSelectCourse?: (course: Course) => void;
}

export function TrustAndRoleMatcher({
  onPreviewCourse,
}: TrustAndRoleMatcherProps) {
  const prefersReducedMotion = useReducedMotion();
  const coursesCarouselRef = useRef<HTMLDivElement | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<string>(CAREER_ROLES[0].id);
  const activeRole = CAREER_ROLES.find((r) => r.id === selectedRoleId) ?? CAREER_ROLES[0];
  const matchedCourses = activeRole.courseIds
    .map((id) => getCourseById(id))
    .filter((c): c is Course => Boolean(c));

  useEffect(() => {
    coursesCarouselRef.current?.scrollTo({ left: 0, behavior: 'auto' });
  }, [selectedRoleId]);

  const scrollMatchedBy = (direction: -1 | 1) => {
    coursesCarouselRef.current?.scrollBy({
      left: direction * 296,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      id="career-paths"
      className="bg-[#00153D] border-b border-white/10"
    >
      {/* Part 1: Industry Benchmarks & Proof Strip */}
      <div className="border-b border-white/10 bg-[#00153D]/90">
        <div className="max-w-[1200px] mx-auto px-6 py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/80">
            <span className="font-bold uppercase tracking-[0.06em] text-[#FFE264]">
              Industry-Standard Labs
            </span>
            <span className="tabular-nums font-semibold text-white">
              17,300+ Capstone Reviews
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span className="tabular-nums font-semibold text-white">
              94% Rubric Pass Rate
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span className="font-semibold text-white">
              Lesson 1 Free — Zero Card Required
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {ECOSYSTEM_BENCHMARKS.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2 text-xs text-white/75"
              >
                <span className="font-bold text-white">{item.label}</span>
                <span className="text-white/45">/</span>
                <span>{item.detail}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Part 2: Career Role Selector & Compensation Outcomes */}
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#F2A900]">
              Choose Your Career Outcome
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-white text-balance">
              Match a target role to your capstone track
            </h2>
            <p className="mt-3 text-base text-white/80 leading-relaxed">
              Pick the job role you are preparing for to inspect typical compensation ranges,
              verified portfolio deliverables, and launch Lesson 01 immediately without signing up.
            </p>
          </div>

          {/* Interactive Role Switcher */}
          <div
            className="scroll-edge-mask inline-flex flex-nowrap items-center gap-1 p-1.5 pr-6 rounded-xl glass-midnight border border-white/15 overflow-x-auto max-w-full shrink-0"
            role="tablist"
            aria-label="Target Career Roles"
          >
            {CAREER_ROLES.map((role) => {
              const active = role.id === activeRole.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`tactile-press relative px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#00205B]' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="career-role-pill"
                      transition={SPRING_CRITICALLY_DAMPED}
                      className="absolute inset-0 rounded-lg bg-[#F2A900] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{role.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeRole.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={SPRING_SNAPPY}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch"
          >
            {/* Left Role Outcome Brief */}
            <div className="w-full min-w-0 lg:col-span-5 glass-midnight border border-white/15 rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#FFE264]">
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <span>{activeRole.roleTitle}</span>
                </div>

                <h3 className="mt-3 text-[26px] sm:text-2xl font-bold tracking-[-0.015em] leading-snug text-white">
                  {activeRole.headline}
                </h3>

                <p className="mt-3.5 text-[15px] sm:text-sm text-white/85 sm:text-white/80 leading-relaxed">
                  {activeRole.summary}
                </p>

                {/* Outcome Metrics */}
                <div className="mt-7 sm:mt-6 pt-5 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-white/60">
                      US / Remote Salary Band
                    </p>
                    <p className="mt-1 text-2xl sm:text-xl font-extrabold text-[#FFE264] tabular-nums">
                      {activeRole.salaryBand}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-white/60">
                      Typical Pace
                    </p>
                    <p className="mt-1 text-base sm:text-sm font-bold text-white tabular-nums">
                      {activeRole.completionTimeline}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7 sm:mt-6 pt-5 border-t border-white/15 space-y-2.5 sm:space-y-2">
                <div className="flex items-center gap-2 text-sm sm:text-xs font-semibold text-white">
                  <TrendingUp className="w-4 h-4 text-[#F2A900] shrink-0" />
                  <span>{activeRole.jobGrowth}</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-white/80 sm:text-white/75">
                  {activeRole.keySkills.map((skill, idx) => (
                    <React.Fragment key={skill}>
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span>{skill}</span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Matched Courses: Horizontal Swipe Carousel on Mobile, 2-Column Grid on Tablet/Desktop */}
            <div className="min-w-0 lg:col-span-7 flex flex-col">
              {matchedCourses.length > 1 && (
                <div className="flex sm:hidden items-center justify-between gap-3 mb-3">
                  <p className="text-xs font-semibold text-white/80 tabular-nums">
                    {matchedCourses.length} matched courses · Swipe sideways
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => scrollMatchedBy(-1)}
                      aria-label="Previous matched course"
                      className="tactile-press inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#00205B] border border-white/20 text-white hover:border-[#F2A900] cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollMatchedBy(1)}
                      aria-label="Next matched course"
                      className="tactile-press inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#00205B] border border-white/20 text-white hover:border-[#F2A900] cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div
                ref={coursesCarouselRef}
                data-testid="role-matched-courses-list"
                className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-6 px-6 gap-4 pb-2 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible"
              >
                {matchedCourses.map((course) => {
                  const thumb = getCourseThumbnail(course);
                  const mobileWidthClass =
                    matchedCourses.length === 1
                      ? 'w-full sm:w-auto'
                      : 'w-[68vw] max-w-[248px] sm:w-auto';

                  return (
                    <div
                      key={course.id}
                      className={`shrink-0 snap-start sm:shrink ${mobileWidthClass} bg-white text-[#00205B] rounded-2xl overflow-hidden flex flex-col justify-between shadow-xl border border-white/15`}
                    >
                      <div>
                        <Link
                          href={`/courses/${course.slug}`}
                          aria-label={`Open ${course.title} course page`}
                          className="group/thumb relative block h-32 sm:h-36 w-full bg-[#00153D] overflow-hidden"
                        >
                          <Image
                            src={thumb}
                            alt={course.title}
                            fill
                            sizes="(max-width: 640px) 248px, 320px"
                            referrerPolicy="no-referrer"
                            className="object-cover transition-transform duration-300 group-hover/thumb:scale-[1.04]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#00153D]/60 via-transparent to-transparent" />
                        </Link>

                        <div className="p-3.5 sm:p-4">
                          <p className="text-[11px] font-semibold text-[#003087]">
                            {course.level}
                          </p>

                          <h4 className="mt-1 text-sm sm:text-base font-extrabold tracking-[-0.015em] text-[#00205B] leading-snug line-clamp-2">
                            <Link
                              href={`/courses/${course.slug}`}
                              className="hover:text-[#003087] transition-colors"
                            >
                              {course.title}
                            </Link>
                          </h4>

                          <p className="mt-1.5 text-xs text-[#00205B]/75 truncate">
                            Capstone:{' '}
                            <span className="font-semibold text-[#00205B]">
                              {course.capstoneTitle}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="px-3.5 pb-3.5 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 text-xs text-[#00205B]/75 tabular-nums min-w-0">
                          <Star className="w-3.5 h-3.5 fill-[#F2A900] text-[#F2A900] shrink-0" />
                          <span className="font-bold text-[#00205B]">
                            {course.rating.toFixed(1)}
                          </span>
                          <span className="truncate">
                            ({course.reviewCount.toLocaleString()})
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onPreviewCourse(course)}
                          className="tactile-press inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Try Lesson 1</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {matchedCourses.length % 2 === 1 && (
                  <div className="hidden sm:flex rounded-2xl glass-midnight border border-white/15 p-6 flex-col justify-between">
                    <div>
                      <ShieldCheck className="w-6 h-6 text-[#F2A900]" />
                      <h4 className="mt-3 text-lg font-extrabold text-white">
                        Verified Credential &amp; LinkedIn Proof
                      </h4>
                      <p className="mt-2 text-xs text-white/80 leading-relaxed">
                        Finish all 12 lessons and score 80+ on the Mentor Rubric to mint a
                        QR-verified certificate you can add to your LinkedIn profile in one click.
                      </p>
                    </div>
                    <Link
                      href="/signup"
                      className="tactile-press mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#FFE264] hover:underline"
                    >
                      <span>Create free learner account</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

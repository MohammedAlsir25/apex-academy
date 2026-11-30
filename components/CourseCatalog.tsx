'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Play,
  Search,
  Star,
} from 'lucide-react';
import {
  COURSES,
  TRACK_FILTERS,
  type Course,
  type DisciplineTrack,
  type SkillLevel,
} from '@/lib/curriculum';
import { getCourseThumbnail } from '@/lib/course-assets';
import type { CertificateRecord, EnrollmentRecord } from '@/lib/storage';
import { SPRING_CRITICALLY_DAMPED } from './FluidPrimitives';

const FEATURED_ALL_TRACK_IDS = [
  'python-programming-mastery',
  'sql-relational-mastery',
  'prompt-engineering-systems',
  'ui-ux-product-designer',
];

interface CourseCatalogProps {
  variant?: 'featured' | 'full';
  initialTrack?: 'All Tracks' | DisciplineTrack;
  enrollments: Record<string, EnrollmentRecord>;
  certificates: Record<string, CertificateRecord>;
  isAuthenticated: boolean;
  onSelectCourse?: (course: Course) => void;
  onResumeCourse: (course: Course) => void;
  onPreviewCourse: (course: Course) => void;
}

export function CourseCatalog({
  variant = 'featured',
  initialTrack = 'All Tracks',
  enrollments,
  certificates,
  isAuthenticated,
  onResumeCourse,
  onPreviewCourse,
}: CourseCatalogProps) {
  const prefersReducedMotion = useReducedMotion();
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<'All Tracks' | DisciplineTrack>(
    initialTrack
  );
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [searchQuery, setSearchQuery] = useState('');


  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COURSES.filter((course) => {
      if (selectedTrack !== 'All Tracks' && course.track !== selectedTrack) return false;
      if (variant === 'full' && selectedLevel !== 'All' && course.level !== selectedLevel) {
        return false;
      }
      if (variant === 'full' && q) {
        return (
          course.title.toLowerCase().includes(q) ||
          course.subtitle.toLowerCase().includes(q) ||
          course.capstoneTitle.toLowerCase().includes(q) ||
          course.track.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedTrack, selectedLevel, searchQuery, variant]);

  const displayedCourses = useMemo(() => {
    if (variant === 'full') return filteredCourses;
    if (selectedTrack === 'All Tracks') {
      const curated = FEATURED_ALL_TRACK_IDS.map((id) =>
        filteredCourses.find((course) => course.id === id)
      ).filter((course): course is Course => Boolean(course));
      if (curated.length === 4) return curated;
    }
    return filteredCourses.slice(0, 4);
  }, [filteredCourses, selectedTrack, variant]);

  useEffect(() => {
    carouselRef.current?.scrollTo({ left: 0, behavior: 'auto' });
  }, [selectedTrack, selectedLevel, searchQuery]);

  const scrollCarouselBy = (direction: -1 | 1) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * 264,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const trackCatalogHref =
    selectedTrack === 'All Tracks'
      ? '/courses'
      : `/courses?track=${encodeURIComponent(selectedTrack)}`;

  const gridColumnsClass =
    variant === 'featured' ? 'lg:grid-cols-4' : 'lg:grid-cols-3';

  return (
    <section
      id="catalog"
      className={variant === 'featured' ? 'py-20 bg-[#00205B]' : 'py-14 md:py-16 bg-[#00205B]'}
    >
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Catalog Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#F2A900]">
              {variant === 'featured'
                ? 'Multi-Discipline Curriculum'
                : `All Academy Tracks (${COURSES.length} Courses)`}
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-white">
              {variant === 'featured'
                ? 'Explore Top-Rated Tracks'
                : 'Explore Every Capstone Course'}
            </h2>
          </div>

          {variant === 'featured' ? (
            <Link
              href="/courses"
              className="tactile-press inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-[#F2A900] border border-white/20 hover:border-[#F2A900] text-white hover:text-[#00205B] text-xs font-bold whitespace-nowrap self-start md:self-auto transition-colors"
            >
              <span>Explore all {COURSES.length} courses</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-white/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search courses or capstones..."
                  aria-label="Search courses"
                  className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-xl bg-[#00153D] border border-white/15 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#F2A900] transition-colors"
                />
              </div>

              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value as 'All' | SkillLevel)}
                aria-label="Filter by skill level"
                className="tactile-press px-3.5 py-2.5 rounded-xl bg-[#00153D] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F2A900] cursor-pointer"
              >
                <option value="All">All Levels</option>
                <option value="Foundational">Foundational</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Capstone">Capstone</option>
              </select>
            </div>
          )}
        </div>

        {/* Interactive Track Filter Tabs with Soft Scroll Edge Mask & Spring Pill */}
        <div className="scroll-edge-mask flex items-center gap-2 overflow-x-auto pb-3 pr-8 mb-8 border-b border-white/10">
          {TRACK_FILTERS.map((track) => {
            const active = selectedTrack === track;
            return (
              <button
                key={track}
                type="button"
                onClick={() => setSelectedTrack(track)}
                className={`tactile-press relative px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[#00205B]'
                    : 'bg-[#00153D]/80 text-white/80 hover:text-white border border-white/10'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`catalog-track-pill-${variant}`}
                    transition={SPRING_CRITICALLY_DAMPED}
                    className="absolute inset-0 rounded-lg bg-[#F2A900] shadow-sm"
                  />
                )}
                <span className="relative z-10">{track}</span>
              </button>
            );
          })}
        </div>

        {/* Course Carousel (Mobile) & Row/Grid (Desktop) */}
        {displayedCourses.length === 0 ? (
          <div className="rounded-2xl glass-midnight border border-white/15 p-12 text-center">
            <p className="text-lg font-bold text-white">No courses match your current filters</p>
            <p className="mt-2 text-sm text-white/75">
              Clear your search query or switch back to All Tracks to view the full academy catalog.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTrack('All Tracks');
                setSelectedLevel('All');
                setSearchQuery('');
              }}
              className="tactile-press mt-6 px-5 py-2.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-sm font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {displayedCourses.length > 1 && (
              <div className="flex md:hidden items-center justify-between gap-3 mb-3.5">
                <p className="text-xs font-semibold text-white/80 tabular-nums">
                  {variant === 'featured'
                    ? `${displayedCourses.length} top picks · Swipe sideways`
                    : `${displayedCourses.length} courses · Swipe sideways`}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollCarouselBy(-1)}
                    aria-label="Previous courses"
                    className="tactile-press inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#00153D] border border-white/20 text-white hover:border-[#F2A900] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarouselBy(1)}
                    aria-label="Next courses"
                    className="tactile-press inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#00153D] border border-white/20 text-white hover:border-[#F2A900] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div
              ref={carouselRef}
              data-testid="course-catalog-list"
              className={`flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-6 px-6 gap-4 pb-2 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 ${gridColumnsClass} md:gap-5 md:overflow-visible`}
            >
              {displayedCourses.map((course) => {
                const enrollment = enrollments[course.id];
                const certificate = certificates[course.id];
                const completedCount = enrollment
                  ? Object.values(enrollment.modules).filter((m) => m.completed).length
                  : 0;
                const percentComplete = Math.round(
                  (completedCount / course.modules.length) * 100
                );
                const thumb = getCourseThumbnail(course);
                const mobileWidthClass =
                  displayedCourses.length === 1
                    ? 'w-full md:w-auto'
                    : 'w-[68vw] max-w-[248px] sm:w-[272px] md:w-auto';

                return (
                  <motion.article
                    key={course.id}
                    whileHover={{ y: -4 }}
                    transition={SPRING_CRITICALLY_DAMPED}
                    className={`group shrink-0 snap-start md:shrink ${mobileWidthClass} bg-white text-[#00205B] rounded-2xl overflow-hidden border border-white/15 flex flex-col justify-between shadow-xl relative`}
                  >
                    <div>
                      {/* Compact Clickable Course Cover Link */}
                      <Link
                        href={`/courses/${course.slug}`}
                        aria-label={`Open ${course.title} course page`}
                        data-testid={`course-card-image-link-${course.id}`}
                        className="group/thumb relative block h-36 sm:h-40 w-full bg-[#00153D] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2A900] focus-visible:ring-inset"
                      >
                        <Image
                          src={thumb}
                          alt={course.title}
                          fill
                          sizes="(max-width: 768px) 272px, 320px"
                          referrerPolicy="no-referrer"
                          className="object-cover transition-transform duration-300 group-hover/thumb:scale-[1.04]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#00153D]/60 via-transparent to-transparent" />

                        {/* Frosted Glass Circular Progress Indicator */}
                        {enrollment && !certificate && (
                          <div className="pointer-events-none absolute top-2.5 right-2.5 glass-chip text-white px-2.5 py-1 rounded-full flex items-center gap-2 border border-white/25">
                            <svg
                              className="w-4 h-4 -rotate-90"
                              viewBox="0 0 36 36"
                              aria-hidden="true"
                            >
                              <path
                                className="text-white/20"
                                strokeWidth="4"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                              <path
                                className="text-[#F2A900]"
                                strokeDasharray={`${percentComplete}, 100`}
                                strokeWidth="4"
                                strokeLinecap="round"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                            </svg>
                            <span className="text-[11px] font-extrabold tabular-nums text-white">
                              {percentComplete}%
                            </span>
                          </div>
                        )}
                      </Link>

                      {/* Compact Coursera-Style Card Body */}
                      <div className="p-3.5 md:p-4">
                        <p className="text-[11px] font-semibold text-[#003087]">
                          {course.level}
                        </p>

                        <h3 className="mt-1 text-sm sm:text-base font-extrabold tracking-[-0.015em] text-[#00205B] leading-snug line-clamp-2">
                          <Link
                            href={`/courses/${course.slug}`}
                            className="hover:text-[#003087] transition-colors"
                          >
                            {course.title}
                          </Link>
                        </h3>

                        <p className="mt-1.5 text-xs text-[#00205B]/75 truncate">
                          Capstone:{' '}
                          <span className="font-semibold text-[#00205B]">
                            {course.capstoneTitle}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Compact Card Footer */}
                    <div className="px-3.5 pb-3.5 pt-2.5 md:px-4 md:pb-4 md:pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-xs text-[#00205B]/75 tabular-nums min-w-0">
                        <Star className="w-3.5 h-3.5 fill-[#F2A900] text-[#F2A900] shrink-0" />
                        <span className="font-bold text-[#00205B]">
                          {course.rating.toFixed(1)}
                        </span>
                        <span className="truncate">
                          ({course.reviewCount.toLocaleString()})
                        </span>
                      </div>

                      {certificate ? (
                        <button
                          type="button"
                          onClick={() => onResumeCourse(course)}
                          className="tactile-press inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#00205B] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#003087]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#F2A900]" />
                          <span>Certified</span>
                        </button>
                      ) : enrollment ? (
                        <button
                          type="button"
                          onClick={() => onResumeCourse(course)}
                          className="tactile-press inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>
                            Resume ({completedCount}/{course.modules.length})
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onPreviewCourse(course)}
                          className="tactile-press inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>{isAuthenticated ? 'Start Lesson 1' : 'Try Lesson 1'}</span>
                        </button>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {variant === 'featured' && filteredCourses.length > displayedCourses.length && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-white/75 border-t border-white/10 pt-4">
                <span className="tabular-nums">
                  Showing {displayedCourses.length} of {filteredCourses.length} courses in{' '}
                  <strong className="text-white font-semibold">{selectedTrack}</strong>
                </span>
                <Link
                  href={trackCatalogHref}
                  className="inline-flex items-center gap-1.5 font-bold text-[#FFE264] hover:text-white"
                >
                  <span>View all {filteredCourses.length} courses in catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

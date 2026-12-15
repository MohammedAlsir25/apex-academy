'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Play,
  Search,
  X,
} from 'lucide-react';
import { COURSE_CATALOG, TRACK_FILTERS } from '@/lib/catalog-index';
import type { CourseSummary, DisciplineTrack, SkillLevel } from '@/lib/curriculum-types';
import { getCourseThumbnail } from '@/lib/course-assets';
import {
  COURSE_FORMAT_NOTE,
  TAXONOMY_SUMMARY,
  courseDurationMinutes,
  formatDuration,
  totalDurationMinutes,
} from '@/lib/course-metrics';
import type { CertificateRecord, EnrollmentRecord } from '@/lib/storage';
import { CURATED_STARTER_IDS, JAM_CURATION_NOTE } from '@/lib/marketing-principles';
import { CourseCoverImage } from './CourseCoverImage';
import {
  AttentionPulse,
  RollingNumber,
  ScrollReveal,
  SPRING_CRITICALLY_DAMPED,
  useSafeReducedMotion,
} from './FluidPrimitives';

const TRACK_BRIEF_SUMMARIES: Record<'All Pathways' | DisciplineTrack, string> = {
  'All Pathways': '14 courses across 3 career pathways — finish a pathway to earn its diploma.',
  'Engineering, AI & Automation': 'Python, Prompt Engineering, ML, Full-Stack TypeScript & AI for Business Leaders.',
  'Data, SQL & IT Operations': 'SQL, Data Analyst BI, Cybersecurity, Excel Finance & IT Support.',
  'Design, Growth & Social': 'UI/UX Product Design, Agile PM, Growth & Social Strategy.',
};

interface CourseCatalogProps {
  variant?: 'featured' | 'full';
  initialTrack?: 'All Pathways' | DisciplineTrack;
  enrollments: Record<string, EnrollmentRecord>;
  certificates: Record<string, CertificateRecord>;
  bookmarkedCourseIds?: string[];
  savedOnly?: boolean;
  loadingCourseId?: string | null;
  onSavedOnlyChange?: (savedOnly: boolean) => void;
  onToggleBookmark?: (courseId: string) => void;
  isAuthenticated: boolean;
  onSelectCourse?: (course: CourseSummary) => void;
  onResumeCourse: (course: CourseSummary) => void;
  onPreviewCourse: (course: CourseSummary) => void;
}

export function CourseCatalog({
  variant = 'featured',
  initialTrack = 'All Pathways',
  enrollments,
  certificates,
  bookmarkedCourseIds = [],
  savedOnly: controlledSavedOnly,
  loadingCourseId,
  onSavedOnlyChange,
  onToggleBookmark,
  isAuthenticated,
  onResumeCourse,
  onPreviewCourse,
}: CourseCatalogProps) {
  const router = useRouter();
  const prefersReducedMotion = useSafeReducedMotion();
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const trackShelfRef = useRef<HTMLDivElement | null>(null);
  const cardDragOriginRef = useRef<{ x: number; y: number } | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<'All Pathways' | DisciplineTrack>(
    initialTrack
  );
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [internalSavedOnly, setInternalSavedOnly] = useState(false);

  const savedOnly = controlledSavedOnly ?? internalSavedOnly;
  const setSavedOnly = (next: boolean) => {
    setInternalSavedOnly(next);
    onSavedOnlyChange?.(next);
  };

  const savedSet = useMemo(() => new Set(bookmarkedCourseIds), [bookmarkedCourseIds]);

  const trackSummaries = useMemo(
    () =>
      TRACK_FILTERS.map((track) => {
        const items =
          track === 'All Pathways'
            ? COURSE_CATALOG
            : COURSE_CATALOG.filter((course) => course.track === track);
        const totalMinutes = totalDurationMinutes(items);
        const totalLessons = items.reduce((sum, c) => sum + c.moduleCount, 0);
        return {
          track,
          count: items.length,
          totalMinutes,
          totalLessons,
          tagline: TRACK_BRIEF_SUMMARIES[track],
        };
      }),
    []
  );

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    // APEX-10: rank by where the query matches — exact title first, then
    // title, capstone, lesson titles, skills/outcomes, then description.
    // The pathway name is deliberately NOT searched: searching "SQL" used
    // to return every course in the "Data, SQL & IT Operations" pathway
    // (including IT Support) even when the course never teaches SQL.
    const scoreCourse = (course: CourseSummary): number => {
      if (!q) return 0;
      const count = (text: string) =>
        text.toLowerCase().split(q).length - 1;
      let score = 0;
      if (course.title.toLowerCase() === q) score += 100;
      else if (course.title.toLowerCase().includes(q)) score += 50;
      score += count(course.capstoneTitle) * 10;
      score +=
        course.modulesMeta.reduce((sum, m) => sum + count(m.title), 0) * 5;
      score += course.outcomes.reduce((sum, o) => sum + count(o), 0) * 3;
      score += count(course.subtitle);
      return score;
    };
    return COURSE_CATALOG.filter((course) => {
      if (selectedTrack !== 'All Pathways' && course.track !== selectedTrack) return false;
      if (variant === 'full' && selectedLevel !== 'All' && course.level !== selectedLevel) {
        return false;
      }
      if (savedOnly && !savedSet.has(course.id)) return false;
      if (q && scoreCourse(course) === 0) return false;
      return true;
    })
      .map((course, index) => ({ course, index, score: scoreCourse(course) }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map(({ course }) => course);
  }, [selectedTrack, selectedLevel, searchQuery, savedOnly, savedSet, variant]);

  const isSearchingOrSaved = Boolean(searchQuery.trim()) || savedOnly;

  const displayedCourses = useMemo(() => {
    if (variant === 'full' || isSearchingOrSaved) return filteredCourses;
    if (selectedTrack === 'All Pathways') {
      const curated = CURATED_STARTER_IDS.map((id) =>
        filteredCourses.find((course) => course.id === id)
      ).filter((course): course is CourseSummary => Boolean(course));
      if (curated.length === 3) return curated;
    }
    return filteredCourses.slice(0, 3);
  }, [filteredCourses, selectedTrack, variant, isSearchingOrSaved]);

  useEffect(() => {
    carouselRef.current?.scrollTo({ left: 0, behavior: 'auto' });
  }, [selectedTrack, selectedLevel, searchQuery, savedOnly]);

  const scrollCarouselBy = (direction: -1 | 1) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * 264,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const scrollTrackShelfBy = (direction: -1 | 1) => {
    const el = trackShelfRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * 270,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const trackCatalogHref =
    selectedTrack === 'All Pathways'
      ? '/courses'
      : `/courses?track=${encodeURIComponent(selectedTrack)}`;

  const isCuratedThreeMode =
    variant === 'featured' && !isSearchingOrSaved && displayedCourses.length <= 3;
  const gridColumnsClass = isCuratedThreeMode ? 'lg:grid-cols-3' : 'lg:grid-cols-4';

  return (
    <section
      id="catalog"
      className={variant === 'featured' ? 'py-16 md:py-20 bg-[#F8FAFC]' : 'py-8 md:py-10 bg-[#F8FAFC]'}
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
        {/* Catalog Header + Search & Saved Filter */}
        <ScrollReveal>
          <div className={`flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${variant === 'featured' ? 'mb-6' : 'mb-5'}`}>
            <div>
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
                {variant === 'featured'
                  ? 'Multi-Discipline Curriculum'
                  : TAXONOMY_SUMMARY}
              </p>
              {variant === 'featured' ? (
                <h2 className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0F172A]">
                  Explore Courses by Pathway
                </h2>
              ) : (
                <h1 className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0F172A]">
                  Explore Every Capstone Course
                </h1>
              )}
              <p className="mt-2 max-w-2xl text-sm text-[#475569] leading-relaxed">
                {TAXONOMY_SUMMARY}. A course is one 12-milestone build ending in a graded
                capstone; a pathway groups related courses, and completing every course in a
                pathway earns its diploma. {COURSE_FORMAT_NOTE}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search courses, skills, capstones..."
                  aria-label="Search courses"
                  data-testid="catalog-search-input"
                  className="w-full sm:w-64 min-h-[44px] pl-10 pr-9 py-2 rounded-xl bg-white border border-slate-200 text-sm text-[#0F172A] placeholder:text-[#5B6B82] focus:outline-none focus:border-[#0056D2] transition-colors shadow-xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear course search"
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full hover:bg-slate-100 text-[#5B6B82] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {variant === 'full' && (
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value as 'All' | SkillLevel)}
                  aria-label="Filter by skill level"
                  className="tactile-press min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:border-[#0056D2] cursor-pointer shadow-xs"
                >
                  <option value="All">All Levels</option>
                  <option value="Foundational">Foundational</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Capstone">Capstone</option>
                </select>
              )}

              {onToggleBookmark && (
                <AttentionPulse changeKey={bookmarkedCourseIds.length}>
                  <button
                    type="button"
                    onClick={() => setSavedOnly(!savedOnly)}
                    aria-pressed={savedOnly}
                    data-testid="catalog-saved-filter"
                    className={`tactile-press min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-xs ${
                      savedOnly
                        ? 'bg-[#FFFBEB] border-[#F2A900] text-[#92400E]'
                        : 'bg-white border-slate-200 text-[#334155] hover:border-[#0056D2] hover:text-[#0056D2]'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        savedOnly || bookmarkedCourseIds.length > 0
                          ? 'fill-[#F2A900] text-[#F2A900]'
                          : ''
                      }`}
                    />
                    <span className="tabular-nums">
                      Saved (<RollingNumber value={bookmarkedCourseIds.length} />)
                    </span>
                  </button>
                </AttentionPulse>
              )}

              {variant === 'featured' && (
                <Link
                  href="/courses"
                  className="tactile-press min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-[#0056D2] border border-slate-200 hover:border-[#0056D2] text-[#0F172A] hover:text-white text-xs font-bold whitespace-nowrap transition-colors shadow-xs"
                >
                  <span>All {COURSE_CATALOG.length}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Scroll-Snap Track Shelf (Scroll Snap + Rolling Track Stats + Morphing Active Border) */}
        <div className="mb-5">
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <AttentionPulse changeKey={`${selectedTrack}-${selectedLevel}-${searchQuery}-${filteredCourses.length}`}>
              <p
                className="text-xs font-semibold text-[#475569] tabular-nums"
                data-testid="catalog-result-count"
              >
                {isCuratedThreeMode ? (
                  <>
                    <strong className="text-[#0F172A]">3</strong> curated picks in{' '}
                    <strong className="text-[#0056D2]">{selectedTrack}</strong> ·{' '}
                    <span className="font-normal text-[#5B6B82]">{JAM_CURATION_NOTE}</span>
                  </>
                ) : (
                  <>
                    Showing <strong className="text-[#0F172A]"><RollingNumber value={displayedCourses.length} /></strong>{' '}
                    {displayedCourses.length === 1 ? 'matching course' : 'matching courses'} across{' '}
                    <strong className="text-[#0056D2]">{selectedTrack}</strong>
                  </>
                )}
              </p>
            </AttentionPulse>
            <div className="flex lg:hidden items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => scrollTrackShelfBy(-1)}
                aria-label="Previous pathways"
                className="tactile-press w-11 h-11 rounded-full bg-white border border-slate-200 text-[#0F172A] hover:border-[#0056D2] flex items-center justify-center cursor-pointer shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrackShelfBy(1)}
                aria-label="Next pathways"
                className="tactile-press w-11 h-11 rounded-full bg-white border border-slate-200 text-[#0F172A] hover:border-[#0056D2] flex items-center justify-center cursor-pointer shadow-2xs"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={trackShelfRef}
            data-testid="snap-track-shelf"
            className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-5 px-5 gap-3 pb-1 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-4"
          >
            {trackSummaries.map((item) => {
              const active = selectedTrack === item.track;
              return (
                <button
                  key={item.track}
                  type="button"
                  onClick={() => setSelectedTrack(item.track)}
                  data-testid={`track-shelf-card-${item.track}`}
                  className={`tactile-press relative shrink-0 snap-start w-[72vw] max-w-[260px] sm:w-[250px] lg:w-auto lg:max-w-none text-left rounded-2xl p-4 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EFF6FF] border-[#0056D2] shadow-xs'
                      : 'bg-white border-slate-200 hover:border-[#0056D2]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold tabular-nums">
                    <span className={active ? 'text-[#0056D2]' : 'text-[#475569]'}>
                      <RollingNumber value={item.count} /> Courses · {formatDuration(item.totalMinutes)}
                    </span>
                    <span className="text-[#475569]">
                      {item.totalLessons} Lessons
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-[13px] font-extrabold text-[#0F172A] truncate">
                    {item.track}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5B6B82] line-clamp-1">
                    {item.tagline}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Track Filter Tabs (4 Core Choices = Miller/Hick Sweet Spot) */}
        <div
          role="group"
          aria-label="Filter courses by pathway"
          data-testid="catalog-track-filter-bar"
          className={`flex items-center gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 py-1.5 pb-3 border-b border-slate-200 ${
            variant === 'featured' ? 'mb-7' : 'mb-5'
          }`}
        >
          {TRACK_FILTERS.map((track) => {
            const active = selectedTrack === track;
            return (
              <button
                key={track}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedTrack(track)}
                className={`tactile-press relative min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                  active
                    ? 'bg-[#0056D2] border-[#0056D2] text-white shadow-[0_6px_16px_rgba(0,86,210,0.2)]'
                    : 'bg-white text-[#0F172A] hover:text-[#0056D2] border-slate-300 hover:border-[#0056D2]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`catalog-track-pill-${variant}`}
                    transition={SPRING_CRITICALLY_DAMPED}
                    className="absolute inset-0 rounded-[11px] bg-[#0056D2]"
                  />
                )}
                <span className="relative z-10">{track}</span>
              </button>
            );
          })}
        </div>

        {/* Course Carousel (Mobile) & Row/Grid (Desktop) */}
        {displayedCourses.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center shadow-sm">
            <p className="text-lg font-bold text-[#0F172A]">
              {savedOnly && bookmarkedCourseIds.length === 0
                ? 'No saved courses yet'
                : 'No courses match your current filters'}
            </p>
            <p className="mt-2 text-sm text-[#475569] max-w-md mx-auto">
              {savedOnly && bookmarkedCourseIds.length === 0
                ? 'Click the bookmark button on any course card to shortlist courses you want to revisit.'
                : 'Clear your search query or switch back to All Pathways to view the full academy catalog.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTrack('All Pathways');
                setSelectedLevel('All');
                setSearchQuery('');
                setSavedOnly(false);
              }}
              className="tactile-press mt-6 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {displayedCourses.length > 1 && (
              <div className="flex md:hidden items-center justify-between gap-3 mb-3.5">
                <p className="text-xs font-semibold text-[#475569] tabular-nums">
                  {variant === 'featured' && !isSearchingOrSaved
                    ? `${displayedCourses.length} top picks · Swipe sideways`
                    : `${displayedCourses.length} courses · Swipe sideways`}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollCarouselBy(-1)}
                    aria-label="Previous courses"
                    className="tactile-press inline-flex items-center justify-center w-11 h-11 rounded-full bg-white border border-slate-200 text-[#0F172A] hover:border-[#0056D2] cursor-pointer shadow-xs"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarouselBy(1)}
                    aria-label="Next courses"
                    className="tactile-press inline-flex items-center justify-center w-11 h-11 rounded-full bg-white border border-slate-200 text-[#0F172A] hover:border-[#0056D2] cursor-pointer shadow-xs"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div
              ref={carouselRef}
              data-testid="course-catalog-list"
              className={`flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-5 px-5 gap-3.5 py-2 md:mx-0 md:px-0 md:py-0 md:grid md:grid-cols-2 ${gridColumnsClass} md:gap-3.5 md:overflow-visible`}
            >
              {displayedCourses.map((course, index) => {
                const enrollment = enrollments[course.id];
                const certificate = certificates[course.id];
                const isBookmarked = savedSet.has(course.id);
                const isLoading = loadingCourseId === course.id;
                const completedCount = enrollment
                  ? Object.values(enrollment.modules).filter((m) => m.completed).length
                  : 0;
                const percentComplete = Math.round(
                  (completedCount / Math.max(1, course.moduleCount)) * 100
                );
                const thumb = getCourseThumbnail(course);
                const mobileWidthClass =
                  displayedCourses.length === 1
                    ? 'w-full md:w-auto'
                    : 'w-[72vw] max-w-[264px] sm:w-[272px] md:w-auto md:max-w-none';

                return (
                  <div
                    key={course.id}
                    className={`shrink-0 snap-start md:shrink ${mobileWidthClass} min-w-0`}
                  >
                    <article
                      tabIndex={0}
                      role="link"
                      aria-label={`Open ${course.title} course`}
                      data-testid={`tilted-course-card-${course.id}`}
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
                      className="h-full w-full flex flex-col justify-between rounded-2xl bg-white text-[#0F172A] border border-slate-200 overflow-hidden shadow-[0_8px_24px_rgba(15,23,42,0.05)] hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(0,86,210,0.12)] hover:border-[#0056D2]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0056D2] transition-all cursor-pointer"
                    >
                      {/* Top Landscape Course Cover Link + Sibling Bookmark Button */}
                      <div className="relative aspect-[16/9] min-h-[140px] max-h-[164px] shrink-0 w-full bg-[#0056D2] overflow-hidden">
                        <Link
                          href={`/courses/${course.slug}`}
                          aria-label={`Open ${course.title} course page`}
                          data-testid={`course-card-image-link-${course.id}`}
                          className="group/thumb relative block h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE264] focus-visible:ring-inset"
                        >
                          <CourseCoverImage
                            src={thumb}
                            alt={course.title}
                            courseId={course.id}
                            track={course.track}
                            sizes="(max-width: 768px) 272px, 380px"
                          />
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
                            data-testid={`bookmark-course-${course.id}`}
                            className={`tactile-press absolute top-2.5 left-2.5 z-30 w-11 h-11 rounded-full flex items-center justify-center border shadow-sm cursor-pointer transition-colors ${
                              isBookmarked
                                ? 'bg-[#FFFBEB] border-[#F2A900] text-[#92400E]'
                                : 'bg-white/95 hover:bg-white border-slate-200 text-[#334155]'
                            }`}
                          >
                            <Bookmark
                              className={`w-4 h-4 ${
                                isBookmarked ? 'fill-[#F2A900] text-[#F2A900]' : ''
                              }`}
                            />
                          </button>
                        )}

                        {/* Daylight Frosted Glass Circular Progress Indicator */}
                        {enrollment && !certificate && (
                          <div className="pointer-events-none absolute top-2.5 right-2.5 z-30 glass-daylight-chip text-[#0F172A] px-2.5 py-1 rounded-full flex items-center gap-2 shadow-sm">
                            <svg
                              className="w-4 h-4 -rotate-90"
                              viewBox="0 0 36 36"
                              aria-hidden="true"
                            >
                              <path
                                className="text-slate-200"
                                strokeWidth="4"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                              <path
                                className="text-[#0056D2]"
                                strokeDasharray={`${percentComplete}, 100`}
                                strokeWidth="4"
                                strokeLinecap="round"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                            </svg>
                            <span className="text-[11px] font-extrabold tabular-nums text-[#0F172A]">
                              {percentComplete}%
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Metadata, Title & Primary CTA */}
                      <div className="flex-1 flex flex-col justify-between min-h-0">
                        <div className="p-3.5 min-w-0">
                            <p className="text-[11px] font-semibold text-[#5B6B82] tabular-nums truncate">
                              <span className="text-[#0056D2]">{course.level}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{formatDuration(courseDurationMinutes(course))}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{course.moduleCount} Lessons</span>
                            </p>

                            <h3 className="mt-1 text-sm sm:text-[15px] font-extrabold tracking-[-0.015em] text-[#0F172A] leading-snug line-clamp-2">
                              <Link
                                href={`/courses/${course.slug}`}
                                className="hover:text-[#0056D2] transition-colors"
                              >
                                {course.title}
                              </Link>
                            </h3>

                            <p className="mt-1 text-xs text-[#5B6B82] truncate">
                              Capstone:{' '}
                              <span className="font-semibold text-[#334155]">
                                {course.capstoneTitle}
                              </span>
                            </p>
                            <p className="mt-1.5 text-xs text-[#5B6B82] leading-snug line-clamp-2">
                              <span className="font-semibold text-[#334155]">Skills: </span>
                              {course.outcomes.slice(0, 2).join(' · ')}
                            </p>
                          </div>

                          <div className="px-3.5 pb-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                            <div className="text-xs font-semibold text-[#475569] tabular-nums truncate min-w-0">
                              {course.moduleCount} Lessons · {formatDuration(courseDurationMinutes(course))}
                            </div>

                            {certificate ? (
                              <button
                                type="button"
                                disabled={isLoading}
                                onClick={() => onResumeCourse(course)}
                                className="tactile-press min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#00205B] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#003087] disabled:opacity-60"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#F2A900]" />
                                <span>{isLoading ? 'Opening...' : 'Certified'}</span>
                              </button>
                            ) : enrollment ? (
                              <button
                                type="button"
                                disabled={isLoading}
                                onClick={() => onResumeCourse(course)}
                                className="tactile-press squash-cta min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                              >
                                <span>
                                  {isLoading
                                    ? 'Opening...'
                                    : `Resume (${completedCount}/${course.moduleCount})`}
                                </span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isLoading}
                                onClick={() => onPreviewCourse(course)}
                                className="tactile-press squash-cta min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                              >
                                <Play className="w-3 h-3 fill-current" />
                                <span>
                                  {isLoading
                                    ? 'Opening...'
                                    : isAuthenticated
                                      ? 'Start Lesson 1'
                                      : 'Try Lesson 1'}
                                </span>
                              </button>
                            )}
                          </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>

            {variant === 'featured' &&
              !isSearchingOrSaved &&
              filteredCourses.length > displayedCourses.length && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569] border-t border-slate-200 pt-4">
                  <span className="tabular-nums">
                    Showing {displayedCourses.length} of {filteredCourses.length} courses in{' '}
                    <strong className="text-[#0F172A] font-semibold">{selectedTrack}</strong>
                  </span>
                  <Link
                    href={trackCatalogHref}
                    className="inline-flex items-center gap-1.5 font-bold text-[#0056D2] hover:text-[#0041A3]"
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

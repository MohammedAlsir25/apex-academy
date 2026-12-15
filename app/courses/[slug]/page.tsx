import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { getCourseBySlug } from '@/lib/curriculum';
import { COURSE_CATALOG } from '@/lib/catalog-index';
import { COURSE_CAREER_OUTCOMES } from '@/lib/career-outcomes';
import { getCourseThumbnail } from '@/lib/course-assets';
import {
  COURSE_FORMAT_NOTE,
  courseDurationMinutes,
  formatDuration,
  formatDurationLong,
  isoDuration,
} from '@/lib/course-metrics';
import {
  CAPSTONE_SHIP_GUARANTEE,
  INCLUDED_TEMPLATES,
} from '@/lib/included-templates';
import { ApexLogo } from '@/components/ApexLogo';
import { CourseBookmarkButton } from '@/components/CourseBookmarkButton';
import { CourseHeroImagePreview } from '@/components/CourseHeroImagePreview';
import { CourseSyllabusExplorer } from '@/components/CourseSyllabusExplorer';
import { FaqAccordionSection } from '@/components/FaqAccordionSection';
import { Footer } from '@/components/Footer';
import { ScrollReveal } from '@/components/FluidPrimitives';

interface CoursePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return COURSE_CATALOG.map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course) {
    return {
      title: 'Course Not Found | Apex Academy',
      description: 'Explore project-based courses at Apex Academy.',
    };
  }

  const outcome = COURSE_CAREER_OUTCOMES[course.id];
  const thumb = getCourseThumbnail(course);
  const thumbUrl = typeof thumb === 'string' ? thumb : thumb.src;
  const title = `${course.title} Course`;
  const rawDescription = `${course.subtitle} Build "${course.capstoneTitle}" across ${course.modules.length} step-by-step lessons${
    outcome ? ` for ${outcome.roleTitle} roles.` : '.'
  }`;
  const description =
    rawDescription.length > 148 ? `${rawDescription.slice(0, 145)}...` : rawDescription;

  return {
    title,
    description,
    alternates: {
      canonical: `/courses/${course.slug}`,
    },
    openGraph: {
      title: `${title} | Apex Academy`,
      description,
      url: `/courses/${course.slug}`,
      type: 'website',
      images: [
        {
          url: thumbUrl,
          width: 1200,
          height: 896,
          alt: course.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Apex Academy`,
      description,
      images: [thumbUrl],
    },
  };
}

export default async function CourseLandingPage({ params }: CoursePageProps) {
  const { slug } = await params;
  const course = getCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  const outcome = COURSE_CAREER_OUTCOMES[course.id];
  const thumb = getCourseThumbnail(course);
  const relatedCourses = COURSE_CATALOG.filter(
    (c) => c.track === course.track && c.id !== course.id
  ).slice(0, 2);
  const lessonOne = course.modules[0];
  const syllabusModules = course.modules.map((mod) => ({
    id: mod.id,
    number: mod.number,
    title: mod.title,
    scaffoldingStage: mod.scaffoldingStage,
    durationMinutes: mod.durationMinutes,
    lessonSummary: mod.lessonSummary,
  }));

  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.subtitle,
    educationalLevel: course.level,
    timeRequired: isoDuration(courseDurationMinutes(course)),
    provider: {
      '@type': 'Organization',
      name: 'Apex Academy',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Apex Academy',
    },
    url: `/courses/${course.slug}`,
    inLanguage: 'en',
    teaches: course.outcomes,
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(courseJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 w-full glass-daylight border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <Link href="/" aria-label="Apex Academy Home" className="shrink-0">
              <ApexLogo variant="light" size="sm" />
            </Link>
            <Link
              href="/courses"
              className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0056D2] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Courses</span>
            </Link>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/signin"
              className="inline-flex min-h-[44px] items-center text-xs font-semibold text-[#334155] hover:text-[#0056D2] px-3 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href={`/?preview=${encodeURIComponent(course.id)}`}
              className="tactile-press inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Try Lesson 1 Free</span>
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 pb-28 md:pb-0">
        {/* Hero Overview Band */}
        <section className="border-b border-slate-200 bg-white bg-architectural-grid py-14 md:py-20">
          <div className="max-w-[1200px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                <span>{course.track} pathway</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>{course.level}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="tabular-nums">{formatDurationLong(courseDurationMinutes(course))}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="tabular-nums">{course.modules.length} lessons, step by step</span>
              </div>

              <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] leading-[1.08] text-[#0F172A] text-balance">
                {course.title}
              </h1>

              <p className="mt-4 text-base sm:text-lg text-[#475569] leading-relaxed max-w-2xl">
                {course.subtitle}
              </p>

              <p className="mt-3 text-sm text-[#475569] leading-relaxed max-w-2xl">
                {COURSE_FORMAT_NOTE}
              </p>

              <p className="mt-3 text-sm text-[#475569] leading-relaxed max-w-2xl">
                <strong className="font-semibold text-[#0F172A]">Level: {course.level}.</strong>{' '}
                {course.level === 'Beginner'
                  ? 'No prior experience is assumed — Lesson 1 starts from zero.'
                  : 'It starts with the basics but moves faster, so some familiarity with the subject helps. Lesson 1 is free with no sign-up, so you can check the level before paying.'}
              </p>

              <p className="mt-3 text-sm font-semibold text-[#0F172A] max-w-2xl leading-relaxed">
                What you build: <span className="text-[#0056D2]">&ldquo;{course.capstoneTitle}&rdquo;</span>
                {outcome ? ` — most learners pace this over about ${outcome.completionWeeks}` : ''}. It is
                graded against a published 100-point scoring checklist (80 or more to pass),
                with case-study templates included and our conditional 30-day
                final-project guarantee.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#475569]">
                <span className="tabular-nums font-medium text-[#0F172A]">
                  Runs in your browser · Nothing to install
                </span>
                <span className="tabular-nums">
                  Self-paced · Lesson 1 free, no sign-up · Lessons 2–3 free with an account · Lessons 4–12 paid
                </span>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <Link
                  href={`/?preview=${encodeURIComponent(course.id)}`}
                  className="tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-7 py-3.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white font-bold text-sm shadow-[0_10px_28px_rgba(0,86,210,0.22)] text-center"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Try Lesson 1 Free (No Sign-Up)</span>
                </Link>
                <Link
                  href={`/signup?enroll=${encodeURIComponent(course.id)}`}
                  className="tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3.5 rounded-full bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-slate-300 text-[#0F172A] font-semibold text-sm text-center"
                >
                  <span>Create Free Account &amp; Enroll</span>
                  <ArrowRight className="w-4 h-4 text-[#0056D2]" />
                </Link>
                <CourseBookmarkButton courseId={course.id} courseTitle={course.title} />
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0">
              <CourseHeroImagePreview
                src={thumb}
                alt={course.title}
                courseId={course.id}
                courseTitle={course.title}
                courseTrack={course.track}
                courseLevel={course.level}
                previewHref={`/?preview=${encodeURIComponent(course.id)}`}
                outcome={
                  outcome
                    ? { roleTitle: outcome.roleTitle, completionWeeks: outcome.completionWeeks }
                    : undefined
                }
              />
            </div>
          </div>
        </section>

        {/* Final project & Skills Outcomes */}
        <section className="py-16 bg-[#F8FAFC] border-b border-slate-200">
          <ScrollReveal>
            <div className="max-w-[1200px] mx-auto px-6 grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 bg-white border border-slate-200 text-[#0F172A] rounded-2xl p-7 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                  <Award className="w-4 h-4 text-[#F2A900]" />
                  <span>Your final project (Lesson 12)</span>
                </div>
                <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.015em] text-[#0F172A]">
                  {course.capstoneTitle}
                </h2>
                <p className="mt-3 text-sm text-[#475569] leading-relaxed">
                  {course.capstoneSummary}
                </p>

                <h3 className="mt-6 text-xs font-bold uppercase tracking-[0.05em] text-[#0056D2]">
                  What you will have finished
                </h3>
                <ul className="mt-3 grid sm:grid-cols-2 gap-2.5 text-sm text-[#334155]">
                  {course.capstoneDeliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#0056D2] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-sm text-[#475569] leading-relaxed">
                  Graded against a published 100-point scoring checklist — 80/100 or more to pass.{' '}
                  <Link
                    href="/#sample-capstone"
                    className="font-bold text-[#0056D2] hover:underline"
                  >
                    See a sample final project and its scoring sheet
                  </Link>{' '}
                  (sample only, not a real student) before you pay.
                </p>
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-7 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                    <ShieldCheck className="w-4 h-4 text-[#F2A900]" />
                    <span>Skills &amp; certificate</span>
                  </div>
                  <h2 className="mt-2 text-xl font-extrabold text-[#0F172A]">
                    Skills this course covers
                  </h2>
                  <ul className="mt-4 space-y-2.5 text-sm text-[#334155]">
                    {course.outcomes.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#F2A900] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {outcome && (
                  <div className="mt-6 pt-5 border-t border-slate-200 text-xs text-[#475569] flex flex-wrap items-center justify-between gap-2">
                    <span>Pace: <strong className="text-[#0F172A]">{outcome.completionWeeks}</strong></span>
                    <span className="font-semibold text-[#0056D2]">{outcome.focusArea}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Included templates & guarantee */}
            <div className="max-w-[1200px] mx-auto px-6 mt-8 grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                    Included templates and checklists
                  </span>
                  <span className="text-xs font-semibold text-[#5B6B82]">
                    Available in Lesson 12 and your portfolio
                  </span>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm text-[#334155]">
                  {INCLUDED_TEMPLATES.map((bonus) => (
                    <li key={bonus.id} className="flex items-start justify-between gap-3">
                      <span className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0056D2] mt-0.5 shrink-0" />
                        <span>
                          <strong className="text-[#0F172A]">{bonus.title}</strong> — {bonus.subtitle}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 bg-white border-2 border-[#F2A900]/75 rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#0F172A]">
                    <ShieldCheck className="w-4 h-4 text-[#F2A900] shrink-0" />
                    <span>{CAPSTONE_SHIP_GUARANTEE.badgeLabel}</span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-extrabold text-[#0F172A]">
                    {CAPSTONE_SHIP_GUARANTEE.headline}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {CAPSTONE_SHIP_GUARANTEE.shortPromise}
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
                  <Link
                    href={`/?preview=${encodeURIComponent(course.id)}`}
                    className="font-bold text-[#0056D2] hover:underline"
                  >
                    Try Lesson 1 Free →
                  </Link>
                  <Link
                    href={`/pricing?course=${encodeURIComponent(course.id)}`}
                    className="font-semibold text-[#475569] hover:text-[#0F172A]"
                  >
                    View Plans &amp; Guarantee Terms
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* Full 12-Lesson Syllabus */}
        <section className="py-16 bg-white border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6">
            <ScrollReveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
                    Curriculum Map
                  </p>
                  <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-[#0F172A]">
                    12-Lesson Piece-by-Piece Syllabus
                  </h2>
                </div>
                <Link
                  href={`/?preview=${encodeURIComponent(course.id)}`}
                  className="tactile-press inline-flex items-center gap-1.5 text-xs font-bold text-[#0056D2] hover:underline"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start Lesson 1 free in your browser</span>
                </Link>
              </div>
            </ScrollReveal>

            <CourseSyllabusExplorer
              courseId={course.id}
              modules={syllabusModules}
              lessonOnePreview={{
                deliverableTitle: lessonOne?.deliverableTitle ?? 'Lesson 01 Hands-On Challenge',
                puzzlePiece: lessonOne?.handbook?.puzzlePiece,
                tryItMission: lessonOne?.handbook?.tryItMission,
                starterCode: lessonOne?.starterCode,
                runtime: lessonOne?.runtime,
              }}
            />
          </div>
        </section>

        {/* Course Curriculum, Grading & Certification FAQ */}
        <FaqAccordionSection
          courseTitle={course.title}
          capstoneTitle={course.capstoneTitle}
          moduleCount={course.modules.length}
          surfaceVariant="deep"
        />

        {/* Related courses in the same pathway */}
        {relatedCourses.length > 0 && (
          <section className="py-14 bg-[#F8FAFC] border-t border-slate-200">
            <div className="max-w-[1200px] mx-auto px-6">
              <h2 className="text-xl font-extrabold text-[#0F172A] mb-6">
                More courses in the {course.track} pathway
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                {relatedCourses.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/courses/${rel.slug}`}
                    className="tactile-press rounded-2xl bg-white border border-slate-200 p-6 flex items-center justify-between gap-4 hover:border-[#0056D2]/40 hover:shadow-md transition-all"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0056D2]">
                        {rel.level} · {formatDuration(courseDurationMinutes(rel))} · {rel.moduleCount} Lessons
                      </p>
                      <h3 className="mt-1 text-lg font-extrabold text-[#0F172A] truncate">
                        {rel.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#5B6B82] line-clamp-1">
                        Final project: {rel.capstoneTitle}
                      </p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-[#0056D2] shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />

      {/* Mobile Sticky 56px Action Bar (Fitts's Law, <= 15% Viewport Height) */}
      <div
        aria-label="Course quick actions"
        className="md:hidden fixed inset-x-0 bottom-0 z-30 h-[calc(3.5rem+env(safe-area-inset-bottom))] pb-[env(safe-area-inset-bottom)] bg-white border-t border-slate-200 px-4 flex items-center justify-between gap-2.5 shadow-[0_-8px_24px_rgba(15,23,42,0.08)]"
      >
        <CourseBookmarkButton
          courseId={course.id}
          courseTitle={course.title}
          variant="compact"
        />
        <Link
          href={`/?preview=${encodeURIComponent(course.id)}`}
          className="tactile-press flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap shadow-sm"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Try Lesson 1 Free</span>
        </Link>
      </div>
    </div>
  );
}

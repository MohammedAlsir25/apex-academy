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
  Star,
} from 'lucide-react';
import { getCourseBySlug } from '@/lib/curriculum';
import { COURSE_CATALOG } from '@/lib/catalog-index';
import { COURSE_CAREER_OUTCOMES } from '@/lib/career-outcomes';
import { getCourseThumbnail } from '@/lib/course-assets';
import { getCourseTestimonials } from '@/lib/course-testimonials';
import {
  CAPSTONE_SHIP_GUARANTEE,
  TOTAL_BONUS_STACK_VALUE_USD,
  VALUE_STACK_BONUSES,
} from '@/lib/grand-slam-offer';
import { ApexLogo } from '@/components/ApexLogo';
import { CourseBookmarkButton } from '@/components/CourseBookmarkButton';
import { CourseHeroImagePreview } from '@/components/CourseHeroImagePreview';
import { CourseSyllabusExplorer } from '@/components/CourseSyllabusExplorer';
import { CourseTestimonialsSection } from '@/components/CourseTestimonialsSection';
import { FaqAccordionSection } from '@/components/FaqAccordionSection';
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
      description: 'Explore project-based capstone courses at Apex Academy.',
    };
  }

  const outcome = COURSE_CAREER_OUTCOMES[course.id];
  const thumb = getCourseThumbnail(course);
  const thumbUrl = typeof thumb === 'string' ? thumb : thumb.src;
  const title = `${course.title} Course`;
  const rawDescription = `${course.subtitle} Build "${course.capstoneTitle}" across ${course.modules.length} scaffolded lessons${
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
          height: 900,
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
  const testimonials = getCourseTestimonials(course.id);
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
    timeRequired: `PT${course.durationHours}H`,
    provider: {
      '@type': 'Organization',
      name: 'Apex Academy',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Apex Academy',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: course.rating,
      reviewCount: course.reviewCount,
    },
    offers: {
      '@type': 'Offer',
      category: 'Free Lesson 01 Preview & Account Sync',
      price: '0',
      priceCurrency: 'USD',
    },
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
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0056D2] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Courses</span>
            </Link>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/signin"
              className="text-xs font-semibold text-[#334155] hover:text-[#0056D2] px-3 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href={`/?preview=${encodeURIComponent(course.id)}`}
              className="tactile-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Try Lesson 1 Free</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-20 md:pb-0">
        {/* Hero Overview Band */}
        <section className="border-b border-slate-200 bg-white bg-architectural-grid py-14 md:py-20">
          <div className="max-w-[1200px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                <span>{course.track}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>{course.level}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="tabular-nums">{course.durationHours} Hours</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="tabular-nums">{course.modules.length} Scaffolded Lessons</span>
              </div>

              <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] leading-[1.08] text-[#0F172A] text-balance">
                {course.title}
              </h1>

              <p className="mt-4 text-base sm:text-lg text-[#475569] leading-relaxed max-w-2xl">
                {course.subtitle}
              </p>

              <p className="mt-3 text-sm font-semibold text-[#0F172A] max-w-2xl leading-relaxed">
                Dream Outcome: Ship <span className="text-[#0056D2]">&ldquo;{course.capstoneTitle}&rdquo;</span>
                {outcome ? ` in ${outcome.completionWeeks}` : ' fast'}—with ready case study templates, a
                100-point rubric checklist, and our 30-day ship guarantee.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#475569]">
                <div className="flex items-center gap-1.5 tabular-nums">
                  <Star className="w-4 h-4 fill-[#F2A900] text-[#F2A900]" />
                  <span className="font-bold text-[#0F172A]">{course.rating.toFixed(1)}</span>
                  <span>({course.reviewCount.toLocaleString('en-US')} reviews)</span>
                </div>
                <span className="tabular-nums">
                  Self-paced lessons · Verify fit free in Lessons 01–03
                </span>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <Link
                  href={`/?preview=${encodeURIComponent(course.id)}`}
                  className="tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-7 py-3.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white font-bold text-sm shadow-[0_10px_28px_rgba(0,86,210,0.22)] whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Try Lesson 1 Free (No Sign-Up)</span>
                </Link>
                <Link
                  href={`/signup?enroll=${encodeURIComponent(course.id)}`}
                  className="tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3.5 rounded-full bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-slate-300 text-[#0F172A] font-semibold text-sm whitespace-nowrap"
                >
                  <span>Create Free Account &amp; Enroll</span>
                  <ArrowRight className="w-4 h-4 text-[#0056D2]" />
                </Link>
                <CourseBookmarkButton courseId={course.id} courseTitle={course.title} />
              </div>
            </div>

            <div className="lg:col-span-5">
              <CourseHeroImagePreview
                src={thumb}
                alt={course.title}
                courseTitle={course.title}
                courseTrack={course.track}
                courseLevel={course.level}
                previewHref={`/?preview=${encodeURIComponent(course.id)}`}
                outcome={
                  outcome
                    ? { roleTitle: outcome.roleTitle, salaryBand: outcome.salaryBand }
                    : undefined
                }
              />
            </div>
          </div>
        </section>

        {/* Capstone & Skills Outcomes */}
        <section className="py-16 bg-[#F8FAFC] border-b border-slate-200">
          <ScrollReveal>
            <div className="max-w-[1200px] mx-auto px-6 grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 bg-white border border-slate-200 text-[#0F172A] rounded-2xl p-7 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                  <Award className="w-4 h-4 text-[#F2A900]" />
                  <span>Final Portfolio Capstone</span>
                </div>
                <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.015em] text-[#0F172A]">
                  {course.capstoneTitle}
                </h2>
                <p className="mt-3 text-sm text-[#475569] leading-relaxed">
                  {course.capstoneSummary}
                </p>

                <h3 className="mt-6 text-xs font-bold uppercase tracking-[0.05em] text-[#0056D2]">
                  Verified Deliverables You Ship
                </h3>
                <ul className="mt-3 grid sm:grid-cols-2 gap-2.5 text-sm text-[#334155]">
                  {course.capstoneDeliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#0056D2] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-7 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                    <ShieldCheck className="w-4 h-4 text-[#F2A900]" />
                    <span>Core Skills &amp; Certificate Loop</span>
                  </div>
                  <h2 className="mt-2 text-xl font-extrabold text-[#0F172A]">
                    What hiring panels inspect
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
                  <div className="mt-6 pt-5 border-t border-slate-200 text-xs text-[#64748B] flex flex-wrap items-center justify-between gap-2">
                    <span>Pace: <strong className="text-[#0F172A]">{outcome.completionWeeks}</strong></span>
                    <span className="font-semibold text-[#0056D2]">{outcome.jobDemand}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Included Value Stack Bonuses & 30-Day Guarantee */}
            <div className="max-w-[1200px] mx-auto px-6 mt-8 grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                    Included Bonus Kit · ${TOTAL_BONUS_STACK_VALUE_USD} Standalone Value
                  </span>
                  <span className="text-xs font-semibold text-[#64748B]">
                    Unlocked inside Module 12 &amp; Portfolio
                  </span>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm text-[#334155]">
                  {VALUE_STACK_BONUSES.map((bonus) => (
                    <li key={bonus.id} className="flex items-start justify-between gap-3">
                      <span className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0056D2] mt-0.5 shrink-0" />
                        <span>
                          <strong className="text-[#0F172A]">{bonus.title}</strong> — {bonus.subtitle}
                        </span>
                      </span>
                      <span className="text-xs font-bold text-[#0056D2] tabular-nums whitespace-nowrap shrink-0">
                        ${bonus.standaloneValueUsd} value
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
                  <span>Launch Lesson 01 Free in Browser</span>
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

        {/* Previous Learner Testimonials */}
        <CourseTestimonialsSection
          courseTitle={course.title}
          courseRating={course.rating}
          reviewCount={course.reviewCount}
          testimonials={testimonials}
        />

        {/* Course Curriculum, Grading & Certification FAQ */}
        <FaqAccordionSection
          courseTitle={course.title}
          capstoneTitle={course.capstoneTitle}
          moduleCount={course.modules.length}
          surfaceVariant="deep"
        />

        {/* Related Courses in Track */}
        {relatedCourses.length > 0 && (
          <section className="py-14 bg-[#F8FAFC] border-t border-slate-200">
            <div className="max-w-[1200px] mx-auto px-6">
              <h2 className="text-xl font-extrabold text-[#0F172A] mb-6">
                More Capstone Courses in {course.track}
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
                        {rel.level} · {rel.durationHours}h · {rel.moduleCount} Lessons
                      </p>
                      <h3 className="mt-1 text-lg font-extrabold text-[#0F172A] truncate">
                        {rel.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#64748B] line-clamp-1">
                        Capstone: {rel.capstoneTitle}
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

      {/* Mobile Sticky 56px Action Bar (Fitts's Law, <= 15% Viewport Height) */}
      <div
        aria-label="Course quick actions"
        className="md:hidden fixed inset-x-0 bottom-0 z-30 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 flex items-center justify-between gap-2.5 shadow-[0_-8px_24px_rgba(15,23,42,0.08)]"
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

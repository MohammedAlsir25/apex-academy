import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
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
  LEVEL_DESCRIPTIONS,
  courseDurationMinutes,
  formatDuration,
  formatDurationLong,
  isoDuration,
} from '@/lib/course-metrics';
import { FREE_TIER_SUMMARY, PRICING_PLANS, formatPlanPrice } from '@/lib/pricing';
import { stripInlineMarkdown } from '@/lib/inline-markdown';
import { InlineMarkdown } from '@/components/InlineMarkdown';
import {
  CAPSTONE_SHIP_GUARANTEE,
  INCLUDED_TEMPLATES,
} from '@/lib/included-templates';
import { Header } from '@/components/Header';
import { getSiteBaseUrl } from '@/lib/seo';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { lessonOnePath } from '@/lib/routes';
import { CourseBookmarkButton } from '@/components/CourseBookmarkButton';
import { CourseHeroImagePreview } from '@/components/CourseHeroImagePreview';
import { CourseSyllabusExplorer } from '@/components/CourseSyllabusExplorer';
import { FaqAccordionSection } from '@/components/FaqAccordionSection';
import { Footer } from '@/components/Footer';
import { getCapstoneRubric } from '@/lib/capstone-rubrics';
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
  const title = `${course.title} Course — ${course.level} Final Project`;
  const rawDescription = `${stripInlineMarkdown(course.subtitle)} Build "${course.capstoneTitle}" across ${course.modules.length} step-by-step lessons${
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
          alt: `${course.title} course cover`,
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

  const finalLesson = course.modules[course.modules.length - 1];
  // SQL capstone is execution-marked (verified live 2026-12-16); other
  // courses remain structured self-check until artefact checking ships.
  const isExecutionMarked = course.id === 'sql-relational-mastery';
  const capstoneRubric = getCapstoneRubric(course.id);
  const rubricCriteria = capstoneRubric?.criteria ?? [];
  const rubricTotal = rubricCriteria.reduce((sum, c) => sum + c.weight, 0);
  const sampleScores = capstoneRubric?.sample.breakdown ?? [];
  const sampleTotal = capstoneRubric?.sample.total ?? 0;
  const singleCoursePlan = PRICING_PLANS.single_course;
  const plusMonthlyPlan = PRICING_PLANS.pro_monthly;
  const plusAnnualPlan = PRICING_PLANS.pro_annual;

  const baseUrl = getSiteBaseUrl();
  const courseUrl = `${baseUrl}/courses/${course.slug}`;
  const thumbUrl = typeof thumb === 'string' ? thumb : thumb.src;
  const offer = (plan: typeof PRICING_PLANS.single_course) => ({
    '@type': 'Offer',
    name: plan.name,
    category: plan.name,
    availability: 'https://schema.org/InStock',
    url: `${baseUrl}/pricing?course=${course.id}&plan=${plan.id}`,
    priceSpecification: [
      { '@type': 'PriceSpecification', price: plan.priceAed, priceCurrency: 'AED' },
      { '@type': 'PriceSpecification', price: plan.priceUsd, priceCurrency: 'USD' },
    ],
  });
  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    '@id': `${courseUrl}#course`,
    name: course.title,
    description: stripInlineMarkdown(course.subtitle),
    educationalLevel: course.level,
    timeRequired: isoDuration(courseDurationMinutes(course)),
    image: thumbUrl.startsWith('http') ? thumbUrl : `${baseUrl}${thumbUrl}`,
    provider: { '@id': `${baseUrl}/#organization` },
    url: courseUrl,
    inLanguage: 'en',
    offers: [offer(singleCoursePlan), offer(plusMonthlyPlan), offer(plusAnnualPlan)],
    teaches: course.outcomes.map(stripInlineMarkdown),
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
      courseWorkload: isoDuration(courseDurationMinutes(course)),
      inLanguage: 'en',
    },
  };
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Courses', item: `${baseUrl}/courses` },
      { '@type': 'ListItem', position: 3, name: course.title, item: courseUrl },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([courseJsonLd, breadcrumbJsonLd]).replace(/</g, '\\u003c'),
        }}
      />

      <Header />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Courses', href: '/courses' },
          { label: course.title },
        ]}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 pb-28 md:pb-0">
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
                <InlineMarkdown text={course.subtitle} />
              </p>

              <p className="mt-3 text-sm text-[#475569] leading-relaxed max-w-2xl">
                {COURSE_FORMAT_NOTE}
              </p>

              <p className="mt-3 text-sm text-[#475569] leading-relaxed max-w-2xl">
                <strong className="font-semibold text-[#0F172A]">Level: {course.level}.</strong>{' '}
                {LEVEL_DESCRIPTIONS[course.level]}{' '}
                {course.level === 'Beginner'
                  ? 'Prerequisites: none.'
                  : 'Prerequisites: no specific course is required first, but Lesson 1 is free with no sign-up, so you can check the level before paying.'}
              </p>

              <p className="mt-3 text-sm font-semibold text-[#0F172A] max-w-2xl leading-relaxed">
                What you build: <span className="text-[#0056D2]">&ldquo;{course.capstoneTitle}&rdquo;</span>
                {outcome ? ` — a suggested pace is about ${outcome.completionWeeks}` : ''}. It is
                {isExecutionMarked
                  ? 'marked by executing your queries against the capstone dataset and checking the results against a published 100-point rubric (80 or more to pass),'
                  : 'assessed by a structured self-check against a published 100-point rubric (80 or more to pass),' }
                with case-study templates included and our conditional 30-day
                final-project coaching promise (conditions apply).
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#475569]">
                <span className="tabular-nums font-medium text-[#0F172A]">
                  Runs in your browser · Nothing to install
                </span>
                <span className="tabular-nums">
                  Self-paced · Lesson 1 free, no sign-up · Lessons 2–3 free with an account · Lessons 4–12 paid
                </span>
              </div>

              <div
                data-testid="course-price"
                className="mt-6 max-w-2xl rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5"
              >
                <p className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#0056D2]">
                  Price — Lessons 4–12
                </p>
                <ul className="mt-2.5 space-y-1.5 text-sm text-[#334155] leading-relaxed">
                  <li>
                    <strong className="text-[#0F172A]">
                      {formatPlanPrice(singleCoursePlan, 'AED')} (
                      {formatPlanPrice(singleCoursePlan, 'USD')})
                    </strong>{' '}
                    one payment for this course for life, including its templates
                    and verified certificate. Nothing to renew.
                  </li>
                  <li>
                    Or Apex Plus for all 14 courses:{' '}
                    <strong className="text-[#0F172A]">
                      {formatPlanPrice(plusMonthlyPlan, 'AED')} for 31 days (
                      {formatPlanPrice(plusMonthlyPlan, 'USD')} for 31 days)
                    </strong>{' '}
                    or{' '}
                    <strong className="text-[#0F172A]">
                      {formatPlanPrice(plusAnnualPlan, 'AED')} for 366 days (
                      {formatPlanPrice(plusAnnualPlan, 'USD')} for 366 days)
                    </strong>
                    . Start with a 7-day free trial (free account, no card
                    upfront); it simply expires with no charge, and paid access
                    does not auto-renew.
                  </li>
                </ul>
                <p className="mt-2.5 text-xs text-[#475569] leading-relaxed">
                  {FREE_TIER_SUMMARY}{' '}
                  <Link
                    href={`/pricing?course=${encodeURIComponent(course.id)}&plan=single_course#single-course-plan`}
                    className="font-bold text-[#0056D2] hover:underline"
                  >
                    See this course preselected on pricing, and all plans
                  </Link>
                </p>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <Link
                  href={lessonOnePath(course.slug)}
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
                alt={`${course.title} course cover — ${course.track} pathway, ${course.level} level`}
                courseId={course.id}
                courseTitle={course.title}
                courseTrack={course.track}
                courseLevel={course.level}
                previewHref={lessonOnePath(course.slug)}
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
                  <InlineMarkdown text={course.capstoneSummary} />
                </p>

                <h3 className="mt-6 text-xs font-bold uppercase tracking-[0.05em] text-[#0056D2]">
                  What you will have finished
                </h3>
                <ul className="mt-3 grid sm:grid-cols-2 gap-2.5 text-sm text-[#334155]">
                  {course.capstoneDeliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#0056D2] mt-0.5 shrink-0" />
                      <span><InlineMarkdown text={item} /></span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-sm text-[#475569] leading-relaxed">
                  Graded against this course&apos;s published {rubricTotal}-point scoring
                  checklist below — 80/100 or more to pass. The sample scoresheet
                  there shows how grading reads before you pay (sample only, not
                  a real student).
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
                        <span><InlineMarkdown text={item} /></span>
                      </li>
                    ))}
                  </ul>
                </div>

                {outcome && outcome.stackTags.length > 0 && (
                  <div className="mt-5">
                    <h3 className="text-xs font-bold uppercase tracking-[0.05em] text-[#0056D2]">
                      Tools &amp; topics
                    </h3>
                    <ul className="mt-2.5 flex flex-wrap gap-1.5">
                      {outcome.stackTags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-full bg-[#EFF6FF] border border-[#0056D2]/20 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A]"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {outcome && (
                  <div className="mt-6 pt-5 border-t border-slate-200 text-xs text-[#475569] flex flex-wrap items-center justify-between gap-2">
                    <span>Pace: <strong className="text-[#0F172A]">{outcome.completionWeeks}</strong></span>
                    <span className="font-semibold text-[#0056D2]">{outcome.focusArea}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Included templates & coaching promise */}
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
                    href={lessonOnePath(course.slug)}
                    className="tap-link font-bold text-[#0056D2] hover:underline"
                  >
                    Try Lesson 1 Free →
                  </Link>
                  <Link
                    href={`/pricing?course=${encodeURIComponent(course.id)}&plan=single_course#single-course-plan`}
                    className="tap-link font-semibold text-[#475569] hover:text-[#0F172A]"
                  >
                    View Plans &amp; Coaching Promise
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* Per-course scoring checklist + sample scoresheet */}
        {rubricCriteria.length > 0 && (
          <section
            data-testid="course-scoring-checklist"
            className="py-16 bg-white border-b border-slate-200"
          >
            <div className="max-w-[1200px] mx-auto px-6">
              <ScrollReveal>
                <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
                  {isExecutionMarked ? 'How Lesson 12 is marked' : 'How Lesson 12 is assessed'}
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-[#0F172A]">
                  {course.title} scoring checklist — pass mark 80/100
                </h2>
                <p className="mt-3 max-w-3xl text-sm sm:text-base text-[#475569] leading-relaxed">
                  {isExecutionMarked ? (
                    <>
                      Your four queries are run against the seeded capstone tables.
                      Results are checked automatically — zero-order customers
                      surfaced, refunds excluded, regional totals reconciled,
                      leaderboard ties broken deterministically — and scored
                      against the {rubricCriteria.length} published criteria below,
                      worth{' '}
                    </>
                  ) : (
                    <>
                      Your final project, &ldquo;{course.capstoneTitle}&rdquo;, is
                      assessed by a structured self-check against the{' '}
                      {rubricCriteria.length} published criteria below, worth{' '}
                    </>
                  )}
                  {rubricTotal} points in total. You submit an artefact pack (
                  {capstoneRubric?.artefactType}), not just a brief. Pass is{' '}
                  <strong className="text-[#0F172A]">
                    80/100 or more AND at least half marks in each core criterion
                  </strong>
                  . Download the{' '}
                  <a className="font-bold text-[#0056D2] underline" href={capstoneRubric?.scenarioPack} download>
                    fictional scenario pack (SAMPLE inputs)
                  </a>{' '}
                  before you start.{' '}
                  {isExecutionMarked
                    ? 'Your brief is checked for the required reconciliation. There is no human examiner; the standard is the published rubric and labelled sample, inspectable before you pay.'
                    : 'There is no human examiner: you score your work criterion by criterion against the observable standard, so score honestly — the certificate records the score you declare. Nothing about the standard is hidden until after you pay.'}
                </p>
              </ScrollReveal>

              <div className="mt-8 grid lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7">
                  <h3 className="text-base font-extrabold text-[#0F172A]">
                    The checklist for this course
                  </h3>
                  <ol className="mt-4 space-y-4">
                    {rubricCriteria.map((criterion, idx) => (
                      <li key={criterion.name} className="flex items-start gap-3">
                        <span className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#0056D2]/15 font-mono text-xs font-bold text-[#0056D2] flex items-center justify-center shrink-0 tabular-nums">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-[#0F172A] leading-snug">
                            <InlineMarkdown text={criterion.name} />{' '}
                            <span className="whitespace-nowrap font-extrabold text-[#0056D2] tabular-nums">
                              {criterion.weight} pts{criterion.core ? ' · core' : ''}
                            </span>
                          </p>
                          <p className="mt-1 text-sm text-[#475569] leading-relaxed">
                            <InlineMarkdown text={`Full marks: ${criterion.fullMarks}`} />
                          </p>
                          <p className="mt-1 text-sm text-[#475569] leading-relaxed">
                            <InlineMarkdown text={`Common deductions: ${criterion.deductions}`} />
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                  {finalLesson && finalLesson.acceptanceCriteria.length > 0 && (
                    <>
                      <h3 className="mt-7 text-xs font-bold uppercase tracking-[0.05em] text-[#0056D2]">
                        Lesson 12 acceptance criteria
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm text-[#334155]">
                        {finalLesson.acceptanceCriteria.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#F2A900] mt-0.5 shrink-0" />
                            <span>
                              <InlineMarkdown text={item} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[#0F172A]">
                      Sample scoresheet
                    </h3>
                    <span className="rounded-full bg-[#FFFBEB] border border-[#F2A900]/60 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#92400E]">
                      Sample — not a real student
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                    SAMPLE graded breakdown written by Apex Academy to show the
                    standard — not a real student or outcome. {capstoneRubric?.sample.summary}
                  </p>
                  <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
                    {sampleScores.map((row) => (
                      <div key={row.criterion} className="py-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-semibold text-[#0F172A] leading-snug">
                            <InlineMarkdown text={row.criterion} />
                          </p>
                          <p className="text-sm font-extrabold text-[#0056D2] tabular-nums shrink-0">
                            {row.earned}
                            <span className="text-[#5B6B82] font-semibold">
                              /{row.max}
                            </span>
                          </p>
                        </div>
                        <div
                          className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden"
                          role="img"
                          aria-label={`Sample score ${row.earned} of ${row.max} for ${row.criterion}`}
                        >
                          <div
                            className="h-full rounded-full bg-[#0056D2]"
                            style={{
                              width: `${Math.round((row.earned / row.max) * 100)}%`,
                            }}
                          />
                        </div>
                        <p className="mt-2 text-xs text-[#475569] leading-relaxed">{row.comment}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-[#475569]">
                      Sample total (SAMPLE)
                    </span>
                    <span className="font-extrabold text-[#0F172A] tabular-nums">
                      {sampleTotal}/{rubricTotal} · Pass mark 80/100
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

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
                  href={lessonOnePath(course.slug)}
                  className="tap-link tactile-press items-center gap-1.5 text-xs font-bold text-[#0056D2] hover:underline"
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
          executionMarked={isExecutionMarked}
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
                    className="tactile-press min-w-0 rounded-2xl bg-white border border-slate-200 p-6 flex items-center justify-between gap-4 hover:border-[#0056D2]/40 hover:shadow-md transition-all"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0056D2]">
                        {rel.level} · {formatDuration(courseDurationMinutes(rel))} · {rel.moduleCount} Lessons
                      </p>
                      <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">
                        {rel.title}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-[#0F172A] tabular-nums">
                        {formatPlanPrice(singleCoursePlan, 'AED')} one-time · Lesson 1 free
                      </p>
                      <p className="mt-1 text-xs text-[#5B6B82] leading-relaxed">
                        Final project: <InlineMarkdown text={rel.capstoneTitle} />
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
        className="mobile-action-bar md:hidden fixed inset-x-0 bottom-0 z-30 bg-white border-t border-slate-200 flex items-center justify-between gap-2.5 shadow-[0_-8px_24px_rgba(15,23,42,0.08)]"
      >
        <CourseBookmarkButton
          courseId={course.id}
          courseTitle={course.title}
          variant="compact"
        />
        <Link
          href={lessonOnePath(course.slug)}
          className="tactile-press flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap shadow-sm"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Try Lesson 1 Free</span>
        </Link>
      </div>
    </div>
  );
}

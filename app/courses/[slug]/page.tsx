import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Play,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { COURSES, getCourseBySlug } from '@/lib/curriculum';
import { COURSE_CAREER_OUTCOMES } from '@/lib/career-outcomes';
import { getCourseThumbnail } from '@/lib/course-assets';
import { ApexLogo } from '@/components/ApexLogo';

interface CoursePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return COURSES.map((course) => ({ slug: course.slug }));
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
  const title = `${course.title} Course | Apex Academy`;
  const rawDescription = `${course.subtitle} Build "${course.capstoneTitle}" across ${course.modules.length} scaffolded lessons${
    outcome ? ` for ${outcome.roleTitle} roles (${outcome.salaryBand}).` : '.'
  }`;
  const description =
    rawDescription.length > 158 ? `${rawDescription.slice(0, 155)}...` : rawDescription;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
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
      title,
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
  const relatedCourses = COURSES.filter(
    (c) => c.track === course.track && c.id !== course.id
  ).slice(0, 2);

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
    instructor: {
      '@type': 'Person',
      name: course.instructor.name,
      jobTitle: course.instructor.role,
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
    <div className="min-h-screen flex flex-col bg-[#00205B] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(courseJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 w-full glass-midnight border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <Link href="/" aria-label="Apex Academy Home" className="shrink-0">
              <ApexLogo variant="dark" size="sm" />
            </Link>
            <Link
              href="/#catalog"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Courses</span>
            </Link>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/signin"
              className="text-xs font-semibold text-white/85 hover:text-white px-3 py-2"
            >
              Sign In
            </Link>
            <Link
              href={`/?preview=${encodeURIComponent(course.id)}`}
              className="tactile-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-bold whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Try Lesson 1 Free</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Overview Band */}
        <section className="border-b border-white/10 bg-[#00153D] py-14 md:py-20">
          <div className="max-w-[1200px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#FFE264]">
                <span>{course.track}</span>
                <span aria-hidden="true">·</span>
                <span>{course.level}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{course.durationHours} Hours</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{course.modules.length} Scaffolded Lessons</span>
              </div>

              <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] leading-[1.08] text-white text-balance">
                {course.title}
              </h1>

              <p className="mt-4 text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
                {course.subtitle}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/85">
                <div className="flex items-center gap-1.5 tabular-nums">
                  <Star className="w-4 h-4 fill-[#F2A900] text-[#F2A900]" />
                  <span className="font-bold text-white">{course.rating.toFixed(1)}</span>
                  <span>({course.reviewCount.toLocaleString()} reviews)</span>
                </div>
                <span>
                  Instructor: <strong className="text-white">{course.instructor.name}</strong> ({course.instructor.role}, {course.instructor.organization})
                </span>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <Link
                  href={`/?preview=${encodeURIComponent(course.id)}`}
                  className="tactile-press inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] font-bold text-sm shadow-[0_12px_32px_rgba(242,169,0,0.28)] whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Try Lesson 1 Free (No Sign-Up)</span>
                </Link>
                <Link
                  href={`/signup?enroll=${encodeURIComponent(course.id)}`}
                  className="tactile-press inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full glass-chip border border-white/25 hover:bg-white/15 text-white font-semibold text-sm whitespace-nowrap"
                >
                  <span>Create Free Account &amp; Enroll</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#00205B] shadow-2xl">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={thumb}
                    alt={course.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                    priority
                  />
                </div>
                {outcome && (
                  <div className="p-5 border-t border-white/10 grid grid-cols-2 gap-4 bg-[#00205B]">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-white/60">
                        Target Career Role
                      </p>
                      <p className="mt-1 text-sm font-bold text-white flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-[#F2A900] shrink-0" />
                        <span>{outcome.roleTitle}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-white/60">
                        Typical Compensation
                      </p>
                      <p className="mt-1 text-base font-extrabold text-[#FFE264] tabular-nums">
                        {outcome.salaryBand}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Capstone & Skills Outcomes */}
        <section className="py-16 bg-[#00205B] border-b border-white/10">
          <div className="max-w-[1200px] mx-auto px-6 grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white text-[#00205B] rounded-2xl p-7 shadow-xl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#003087]">
                <Award className="w-4 h-4 text-[#F2A900]" />
                <span>Final Portfolio Capstone</span>
              </div>
              <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.015em] text-[#00205B]">
                {course.capstoneTitle}
              </h2>
              <p className="mt-3 text-sm text-[#00205B]/80 leading-relaxed">
                {course.capstoneSummary}
              </p>

              <h3 className="mt-6 text-xs font-bold uppercase tracking-[0.05em] text-[#003087]">
                Verified Deliverables You Ship
              </h3>
              <ul className="mt-3 grid sm:grid-cols-2 gap-2.5 text-sm text-[#00205B]/90">
                {course.capstoneDeliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#003087] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 glass-midnight border border-white/15 rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#FFE264]">
                  <ShieldCheck className="w-4 h-4 text-[#F2A900]" />
                  <span>Core Skills &amp; Certificate Loop</span>
                </div>
                <h2 className="mt-2 text-xl font-extrabold text-white">
                  What hiring panels inspect
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-white/85">
                  {course.outcomes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#F2A900] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {outcome && (
                <div className="mt-6 pt-5 border-t border-white/15 text-xs text-white/75 flex flex-wrap items-center justify-between gap-2">
                  <span>Pace: <strong className="text-white">{outcome.completionWeeks}</strong></span>
                  <span>{outcome.jobDemand}</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Full 12-Lesson Syllabus */}
        <section className="py-16 bg-[#00153D] border-b border-white/10">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#F2A900]">
                  Curriculum Map
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-white">
                  12-Lesson Piece-by-Piece Syllabus
                </h2>
              </div>
              <Link
                href={`/?preview=${encodeURIComponent(course.id)}`}
                className="tactile-press inline-flex items-center gap-1.5 text-xs font-bold text-[#FFE264] hover:underline"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Launch Lesson 01 Free in Browser</span>
              </Link>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {course.modules.map((mod, idx) => (
                <div
                  key={mod.id}
                  className="rounded-2xl bg-white text-[#00205B] p-5 border border-white/15 flex items-start gap-4"
                >
                  <span
                    className={`w-9 h-9 rounded-xl font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                      idx === 0
                        ? 'bg-[#F2A900] text-[#00205B]'
                        : 'bg-[#00205B]/10 text-[#00205B]'
                    }`}
                  >
                    {mod.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#003087]">
                        {mod.scaffoldingStage}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00205B]/65 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {mod.durationMinutes}m
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-extrabold text-[#00205B]">
                      {mod.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#00205B]/75 leading-relaxed">
                      {mod.lessonSummary}
                    </p>
                    {idx === 0 && (
                      <Link
                        href={`/?preview=${encodeURIComponent(course.id)}`}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#003087] hover:underline"
                      >
                        <Play className="w-3 h-3 fill-[#F2A900] text-[#F2A900]" />
                        <span>Open Free Interactive Preview</span>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Related Courses in Track */}
        {relatedCourses.length > 0 && (
          <section className="py-14 bg-[#00205B]">
            <div className="max-w-[1200px] mx-auto px-6">
              <h2 className="text-xl font-extrabold text-white mb-6">
                More Capstone Courses in {course.track}
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                {relatedCourses.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/courses/${rel.slug}`}
                    className="tactile-press rounded-2xl glass-midnight border border-white/15 p-6 flex items-center justify-between gap-4 hover:border-[#F2A900]/50"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#FFE264]">
                        {rel.level} · {rel.durationHours}h · {rel.modules.length} Lessons
                      </p>
                      <h3 className="mt-1 text-lg font-extrabold text-white truncate">
                        {rel.title}
                      </h3>
                      <p className="mt-1 text-xs text-white/75 line-clamp-1">
                        Capstone: {rel.capstoneTitle}
                      </p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-[#F2A900] shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

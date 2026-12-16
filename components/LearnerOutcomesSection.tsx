'use client';

import React from 'react';
import { InlineMarkdown } from './InlineMarkdown';
import Link from 'next/link';
import { Award, Play } from 'lucide-react';
import { getCourseSummaryById } from '@/lib/catalog-index';
import type { CourseSummary } from '@/lib/curriculum-types';
import { courseDurationMinutes, formatDuration } from '@/lib/course-metrics';
import { ScrollReveal } from './FluidPrimitives';

interface LearnerOutcomesSectionProps {
  onPreviewCourse: (course: CourseSummary) => void;
}

const FEATURED_CAPSTONE_IDS = [
  'sql-relational-mastery',
  'prompt-engineering-systems',
  'ui-ux-product-designer',
] as const;

export function LearnerOutcomesSection({ onPreviewCourse }: LearnerOutcomesSectionProps) {
  const featuredCourses = FEATURED_CAPSTONE_IDS.map((id) => getCourseSummaryById(id)).filter(
    (course): course is CourseSummary => Boolean(course)
  );

  return (
    <section id="product-proof" data-testid="product-proof-section" className="apex-section bg-white border-t border-slate-200">
      <div className="apex-container">
        <ScrollReveal>
          <div className="mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
                What you will have finished
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0F172A] text-balance">
                Concrete projects you can walk through live
              </h2>
              <p className="mt-3 text-base text-[#475569] leading-relaxed">
                Every course ends with one finished project in Lesson 12, assessed by a structured self-check against a published 100-point rubric (80/100 or more to pass). Judge the standard before paying: Lesson 1 is free with no sign-up and Lessons 2–3 are free with an account — and see the{' '}
                <Link href="/#sample-capstone" className="font-semibold text-[#0056D2] hover:underline">
                  sample final project and scoring sheet
                </Link>
                .
              </p>
            </div>

          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-4 sm:gap-5">
          {featuredCourses.map((course, idx) => (
            <ScrollReveal key={course.id} delay={idx * 0.06}>
              <article className="h-full rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6 flex flex-col justify-between gap-5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(0,86,210,0.08)] transition-shadow">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-[#0056D2]">
                      <Award className="w-4 h-4 text-[#F2A900] shrink-0" />
                      <span>Final project</span>
                    </span>
                    <span className="text-[11px] font-semibold text-[#475569] tabular-nums">
                      {course.moduleCount} Lessons · {formatDuration(courseDurationMinutes(course))}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-extrabold text-[#0F172A] leading-snug">
                    <InlineMarkdown text={course.capstoneTitle} />
                  </h3>

                  <p className="mt-2.5 text-sm text-[#334155] leading-relaxed">
                    <InlineMarkdown text={course.capstoneSummary} />
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-[#0056D2]">{course.track}</p>
                    <p className="text-xs text-[#475569] mt-0.5">{course.level} pathway course</p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/80 text-xs">
                    <Link
                      href={`/courses/${course.slug}`}
                      className="tap-link font-semibold text-[#0F172A] hover:text-[#0056D2] hover:underline leading-snug min-w-0"
                    >
                      {course.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => onPreviewCourse(course)}
                      className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full bg-white hover:bg-[#0056D2] text-[#0F172A] hover:text-white border border-slate-200 hover:border-[#0056D2] font-bold shrink-0 cursor-pointer transition-colors"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Try Lesson 1</span>
                    </button>
                  </div>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

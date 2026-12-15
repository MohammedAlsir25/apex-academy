'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Award, Play } from 'lucide-react';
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
    <section id="product-proof" data-testid="product-proof-section" className="py-20 bg-white border-t border-slate-200">
      <div className="max-w-[1200px] mx-auto px-6">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
                Capstone Deliverable Standards
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0F172A] text-balance">
                Concrete projects you can walk through live
              </h2>
              <p className="mt-3 text-base text-[#475569] leading-relaxed">
                Every course culminates in one concrete artefact you ship in Lesson 12, graded against a published 100-point rubric (&ge; 80/100 required to pass). Judge the standard before paying: try Lesson 1 free, then inspect the{' '}
                <Link href="/#sample-capstone" className="font-semibold text-[#0056D2] hover:underline">
                  sample capstone and rubric scoresheet
                </Link>
                .
              </p>
            </div>

            <Link
              href="/?preview=python-programming-mastery"
              data-testid="product-proof-try-lesson-free"
              className="squash-cta inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap self-start md:self-auto shadow-[0_6px_18px_rgba(0,86,210,0.22)]"
            >
              <span>Try Lesson 1 free — no signup</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-6">
          {featuredCourses.map((course, idx) => (
            <ScrollReveal key={course.id} delay={idx * 0.06}>
              <article className="h-full rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6 flex flex-col justify-between gap-5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(0,86,210,0.08)] transition-shadow">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-[#0056D2]">
                      <Award className="w-4 h-4 text-[#F2A900] shrink-0" />
                      <span>Capstone Project</span>
                    </span>
                    <span className="text-[11px] font-semibold text-[#475569] tabular-nums">
                      {course.moduleCount} Lessons · {formatDuration(courseDurationMinutes(course))}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-extrabold text-[#0F172A] leading-snug">
                    {course.capstoneTitle}
                  </h3>

                  <p className="mt-2.5 text-sm text-[#334155] leading-relaxed">
                    {course.capstoneSummary}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-[#0056D2]">{course.track}</p>
                    <p className="text-xs text-[#475569] mt-0.5">{course.level} · {course.track} pathway</p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/80 text-xs">
                    <Link
                      href={`/courses/${course.slug}`}
                      className="font-semibold text-[#0F172A] hover:text-[#0056D2] hover:underline truncate"
                    >
                      {course.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => onPreviewCourse(course)}
                      className="tactile-press inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full bg-white hover:bg-[#0056D2] text-[#0F172A] hover:text-white border border-slate-200 hover:border-[#0056D2] font-bold shrink-0 cursor-pointer transition-colors"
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

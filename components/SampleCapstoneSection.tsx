'use client';

import React from 'react';
import { InlineMarkdown } from './InlineMarkdown';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ClipboardCheck, FileText, Play } from 'lucide-react';
import { getCourseSummaryById } from '@/lib/catalog-index';
import type { CourseSummary } from '@/lib/curriculum-types';
import { ScrollReveal } from './FluidPrimitives';

/**
 * APEX-19 / APEX-23: a clearly labelled SAMPLE final project built from the real
 * Python course data (final project brief, finished work and Lesson 12 scoring checklist
 * criteria in lib/courses/python.ts). The scores are illustrative sample
 * scores only — this is not a real student, and no certificate was issued
 * for it. Sample scores match the sample credential in
 * lib/sample-credentials.ts so the two samples agree.
 */
const SAMPLE_BRIEF =
  'Write your comprehensive Final project Architecture Brief connecting all puzzle pieces: input normalization (`strip().lower()`), currency `round()`, `summarize_expenses`, `analyze_logs` zero-division guard, strict TTL caching (`<`), and `seq` deduplication + bounded retry backoff.';

const SAMPLE_ACCEPTANCE_CRITERIA = [
  'Explains text normalization, negative amount guards, and rounding precision',
  'Documents log error-rate math, zero-length checks, and strict TTL expiry',
  'Details sequence deduplication and capped exponential backoff',
  'Declares >= 80 / 100 on the structured self-check against the published rubric to unlock your Python Certificate',
];

/** Lesson 12 scoring checklist criteria (weights + targets) with illustrative sample scores. */
const SAMPLE_RUBRIC_SCORESHEET = [
  {
    criterion: 'Input Sanitization & Dictionary Aggregation',
    target:
      'Explains normalizing strings with strip/lower, ignoring negative amounts, dictionary .get(), and rounding totals.',
    earned: 34,
    max: 35,
  },
  {
    criterion: 'Zero-Division Guards & Strict TTL Boundaries',
    target:
      'Covers guarding empty log lists against division by zero and enforcing strict < expiry checks in cache lookups.',
    earned: 33,
    max: 35,
  },
  {
    criterion: 'Sequence Deduplication & Bounded Retry Backoff',
    target:
      'Details keeping highest seq per ID and capping exponential retry delays using max_ms and max_attempts.',
    earned: 29,
    max: 30,
  },
] as const;

interface SampleCapstoneSectionProps {
  onPreviewCourse: (course: CourseSummary) => void;
}

export function SampleCapstoneSection({ onPreviewCourse }: SampleCapstoneSectionProps) {
  const course = getCourseSummaryById('python-programming-mastery');
  if (!course) return null;

  const sampleTotal = SAMPLE_RUBRIC_SCORESHEET.reduce((sum, row) => sum + row.earned, 0);
  const sampleMax = SAMPLE_RUBRIC_SCORESHEET.reduce((sum, row) => sum + row.max, 0);
  const lessonTwelve = course.modulesMeta[course.modulesMeta.length - 1];

  return (
    <section
      id="sample-capstone"
      data-testid="sample-capstone-section"
      className="apex-section bg-white border-b border-slate-200"
    >
      <div className="apex-container">
        <ScrollReveal>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
              Sample final project · Sample scoring sheet
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0F172A] text-balance">
              See exactly what you finish in Lesson 12
            </h2>
            <p className="mt-3 text-base text-[#475569] leading-relaxed">
              This is a <strong className="text-[#0F172A]">sample</strong> built from the real{' '}
              {course.title} course brief and scoring checklist, so you can judge the standard before you
              pay. It is not a real student submission, and no certificate was issued for it.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid lg:grid-cols-12 gap-6 items-start">
          {/* Sample brief + project */}
          <div className="lg:col-span-6 rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6 sm:p-7 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFBEB] border border-[#F2A900]/60 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#92400E]">
                <FileText className="w-3.5 h-3.5" />
                Sample — not a real student
              </span>
              <span className="text-xs font-semibold text-[#475569]">
                {course.title} · Lesson {lessonTwelve?.number ?? '12'}: {lessonTwelve?.title}
              </span>
            </div>

            <h3 className="mt-4 text-xl font-extrabold text-[#0F172A] leading-snug">
              Sample final project: <InlineMarkdown text={course.capstoneTitle} />
            </h3>
            <p className="mt-2 text-sm text-[#475569] leading-relaxed"><InlineMarkdown text={course.capstoneSummary} /></p>

            <h4 className="mt-6 text-xs font-bold uppercase tracking-[0.05em] text-[#0056D2]">
              The brief you are given
            </h4>
            <blockquote className="mt-2 rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm text-[#334155] leading-relaxed">
              <InlineMarkdown text={SAMPLE_BRIEF} />
            </blockquote>

            <h4 className="mt-6 text-xs font-bold uppercase tracking-[0.05em] text-[#0056D2]">
              What the finished project includes
            </h4>
            <ul className="mt-2.5 space-y-2 text-sm text-[#334155]">
              {course.capstoneDeliverables.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] mt-0.5 shrink-0" />
                  <span><InlineMarkdown text={item} /></span>
                </li>
              ))}
            </ul>

            <h4 className="mt-6 text-xs font-bold uppercase tracking-[0.05em] text-[#0056D2]">
              Acceptance criteria
            </h4>
            <ul className="mt-2.5 space-y-2 text-sm text-[#334155]">
              {SAMPLE_ACCEPTANCE_CRITERIA.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#F2A900] mt-0.5 shrink-0" />
                  <span><InlineMarkdown text={item} /></span>
                </li>
              ))}
            </ul>
          </div>

          {/* Sample scoring sheet */}
          <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#0F172A]">
                <ClipboardCheck className="w-5 h-5 text-[#0056D2] shrink-0" />
                Sample scoring sheet
              </h3>
              <span className="rounded-full bg-[#EFF6FF] border border-[#0056D2]/25 px-3 py-1 text-xs font-bold text-[#0056D2] tabular-nums">
                Sample score {sampleTotal}/{sampleMax} · Pass mark &ge; 80/100
              </span>
            </div>
            <p className="mt-2 text-sm text-[#475569] leading-relaxed">
              Every final project is assessed by a structured self-check against the same published 100-point rubric. You need at
              least <strong className="text-[#0F172A]">80/100</strong> to pass and earn the
              certificate — the sample scores below only illustrate how the scoresheet reads.
            </p>

            <div className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
              {SAMPLE_RUBRIC_SCORESHEET.map((row) => (
                <div key={row.criterion} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-bold text-[#0F172A] leading-snug">
                      <InlineMarkdown text={row.criterion} />
                    </p>
                    <p className="text-sm font-extrabold text-[#0056D2] tabular-nums shrink-0">
                      {row.earned}
                      <span className="text-[#5B6B82] font-semibold">/{row.max}</span>
                    </p>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-[#475569] leading-relaxed">
                    <InlineMarkdown text={row.target} />
                  </p>
                  <div
                    className="mt-2.5 h-2 rounded-full bg-slate-100 overflow-hidden"
                    role="img"
                    aria-label={`Sample score ${row.earned} of ${row.max} for ${row.criterion}`}
                  >
                    <div
                      className="h-full rounded-full bg-[#0056D2]"
                      style={{ width: `${Math.round((row.earned / row.max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-[#475569]">
                Sample total (illustrative only)
              </span>
              <span className="font-extrabold text-[#0F172A] tabular-nums">
                {sampleTotal}/{sampleMax}
              </span>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onPreviewCourse(course)}
                data-testid="sample-capstone-try-lesson-free"
                className="tactile-press squash-cta inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold cursor-pointer"
              >
                <Play className="w-4 h-4 fill-[#F2A900] text-[#F2A900]" />
                <span>Try {course.title} Lesson 1 free</span>
              </button>
              <Link
                href={`/courses/${course.slug}`}
                className="tactile-press inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-full bg-white hover:bg-[#F8FAFC] border border-slate-300 text-[#0F172A] text-sm font-semibold"
              >
                <span>See the full {course.title} course</span>
                <ArrowRight className="w-4 h-4 text-[#0056D2]" />
              </Link>
            </div>
            <p className="mt-3 text-xs text-[#5B6B82] leading-relaxed">
              Lesson 1 opens in your browser with no sign-up, so you can check the teaching quality
              yourself before paying anything.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

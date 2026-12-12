'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Play, ShieldCheck } from 'lucide-react';
import { getCourseSummaryById } from '@/lib/catalog-index';
import type { CourseSummary } from '@/lib/curriculum-types';
import { LEARNER_OUTCOMES } from '@/lib/career-outcomes';
import { RollingNumber, ScrollReveal } from './FluidPrimitives';

interface LearnerOutcomesSectionProps {
  onPreviewCourse: (course: CourseSummary) => void;
}

export function LearnerOutcomesSection({ onPreviewCourse }: LearnerOutcomesSectionProps) {
  return (
    <section className="py-20 bg-white border-t border-slate-200">
      <div className="max-w-[1200px] mx-auto px-6">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
                Verified Capstone Outcomes
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0F172A] text-balance">
                Proof that holds up in technical interviews
              </h2>
              <p className="mt-3 text-base text-[#475569] leading-relaxed">
                Graduates leave with live sandbox deliverables, scored rubrics, and public verification IDs employers inspect directly.
              </p>
            </div>

            <Link
              href="/signup"
              className="squash-cta inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap self-start md:self-auto shadow-[0_6px_18px_rgba(0,86,210,0.22)]"
            >
              <span>Start Building Free</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-6">
          {LEARNER_OUTCOMES.map((story, idx) => {
            const matchedCourse = getCourseSummaryById(story.courseId);
            return (
              <ScrollReveal key={story.id} delay={idx * 0.06}>
                <article className="h-full rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6 flex flex-col justify-between gap-5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(0,86,210,0.08)] transition-shadow">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="inline-flex items-center gap-1.5 text-[#0056D2]">
                        <ShieldCheck className="w-4 h-4 text-[#F2A900] shrink-0" />
                        <span>
                          Rubric{' '}
                          <RollingNumber
                            value={story.rubricScore}
                            fromValue={Math.max(70, story.rubricScore - 18)}
                            suffix="/100"
                            animateOnMount={true}
                            duration={0.65}
                          />
                        </span>
                      </span>
                      <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                        {story.verificationCode}
                      </span>
                    </div>

                    <blockquote className="mt-4 text-sm text-[#334155] leading-relaxed">
                      &ldquo;{story.quote}&rdquo;
                    </blockquote>
                  </div>

                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <div>
                      <p className="text-sm font-extrabold text-[#0F172A]">{story.name}</p>
                      <p className="text-xs font-semibold text-[#0056D2] mt-0.5">{story.newRole}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">{story.previousBackground}</p>
                    </div>

                    {matchedCourse && (
                      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/80 text-xs">
                        <Link
                          href={`/courses/${matchedCourse.slug}`}
                          className="font-semibold text-[#334155] hover:text-[#0056D2] hover:underline truncate"
                        >
                          {story.courseTitle}
                        </Link>
                        <button
                          type="button"
                          onClick={() => onPreviewCourse(matchedCourse)}
                          className="tactile-press inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full bg-white hover:bg-[#0056D2] text-[#0F172A] hover:text-white border border-slate-200 hover:border-[#0056D2] font-bold shrink-0 cursor-pointer transition-colors"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Try Lesson 1</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

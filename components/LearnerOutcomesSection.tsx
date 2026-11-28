'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Play, ShieldCheck } from 'lucide-react';
import { getCourseById, type Course } from '@/lib/curriculum';
import { LEARNER_OUTCOMES } from '@/lib/career-outcomes';

interface LearnerOutcomesSectionProps {
  onPreviewCourse: (course: Course) => void;
}

export function LearnerOutcomesSection({ onPreviewCourse }: LearnerOutcomesSectionProps) {
  return (
    <section className="py-20 bg-[#00153D] border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#F2A900]">
              Verified Capstone Outcomes
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-white text-balance">
              Proof that holds up in technical interviews
            </h2>
            <p className="mt-3 text-base text-white/80 leading-relaxed">
              Graduates leave with live sandbox deliverables, scored rubrics, and public verification IDs employers inspect directly.
            </p>
          </div>

          <Link
            href="/signup"
            className="tactile-press inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-bold whitespace-nowrap self-start md:self-auto"
          >
            <span>Start Building Free</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {LEARNER_OUTCOMES.map((story) => {
            const matchedCourse = getCourseById(story.courseId);
            return (
              <article
                key={story.id}
                className="rounded-2xl glass-midnight border border-white/15 p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#FFE264] font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#F2A900] shrink-0" />
                      <span>Rubric {story.rubricScore}/100</span>
                    </span>
                    <span className="font-mono text-[11px] text-white/70 tabular-nums">
                      {story.verificationCode}
                    </span>
                  </div>

                  <blockquote className="mt-4 text-sm text-white/90 leading-relaxed">
                    &ldquo;{story.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-3">
                  <div>
                    <p className="text-sm font-extrabold text-white">{story.name}</p>
                    <p className="text-xs font-medium text-[#FFE264] mt-0.5">{story.newRole}</p>
                    <p className="text-xs text-white/65 mt-0.5">{story.previousBackground}</p>
                  </div>

                  {matchedCourse && (
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                      <Link
                        href={`/courses/${matchedCourse.slug}`}
                        className="font-semibold text-white/80 hover:text-white hover:underline truncate"
                      >
                        {story.courseTitle}
                      </Link>
                      <button
                        type="button"
                        onClick={() => onPreviewCourse(matchedCourse)}
                        className="tactile-press inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#F2A900] text-white hover:text-[#00205B] font-bold shrink-0 cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Try Lesson 1</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

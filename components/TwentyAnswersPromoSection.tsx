import React from 'react';
import Link from 'next/link';
import { ArrowRight, ListOrdered } from 'lucide-react';

/**
 * APEX-29: secondary entry point to the "20 Answers" exercise. Deliberately
 * plain and below the product proof / catalogue — it must never compete
 * with the free Lesson 1 CTA. No earnings or outcome claims.
 */
export function TwentyAnswersPromoSection({
  track = null,
  variant = 'homepage',
}: {
  /** Pre-select this pathway on the exercise page (catalogue placement). */
  track?: string | null;
  variant?: 'homepage' | 'catalogue';
}) {
  const href = track
    ? `/20-answers?track=${encodeURIComponent(track)}`
    : '/20-answers';
  return (
    <section
      aria-labelledby={`twenty-answers-promo-${variant}`}
      data-testid={`twenty-answers-promo-${variant}`}
      className="bg-[#F8FAFC]"
    >
      <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-6 sm:py-12">
        <div className="flex flex-col gap-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0056D2]">
              <ListOrdered className="h-4 w-4" /> 20 Answers exercise
            </p>
            <h2
              id={`twenty-answers-promo-${variant}`}
              className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A]"
            >
              Not sure where to start? Write your way there.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Answer one question 20 different ways: what could you learn and
              build in the next 3, 6, or 12 months to move towards your
              target role? The first few will be obvious — the last few are
              usually the ones worth building a plan around. Your answers
              stay private in your browser, and you can download your plan
              without signing up.
            </p>
          </div>
          <Link
            href={href}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#0056D2] bg-white px-6 py-3 text-sm font-bold text-[#0056D2] transition-colors hover:bg-[#0056D2]/5"
          >
            Start the 20 Answers exercise
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

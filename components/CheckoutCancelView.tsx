'use client';

import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { ApexLogo } from './ApexLogo';

export function CheckoutCancelView() {
  const searchParams = useSearchParams();
  const courseParam = searchParams.get('course') ?? '';
  const retryHref = courseParam
    ? `/pricing?course=${encodeURIComponent(courseParam)}`
    : '/pricing';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] bg-architectural-grid text-[#0F172A]">
      <header className="sticky top-0 z-40 w-full glass-daylight border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 h-18 flex items-center justify-between">
          <Link href="/" aria-label="Apex Academy Home">
            <ApexLogo variant="light" size="sm" />
          </Link>
          <Link
            href={retryHref}
            className="text-xs font-semibold text-[#475569] hover:text-[#0056D2] transition-colors"
          >
            Pricing &amp; Plans
          </Link>
        </div>
      </header>

      <main id="main-content" className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 text-[#0F172A] p-8 shadow-xl space-y-5">
          <p className="text-xs font-bold uppercase tracking-[0.05em] text-[#0056D2]">
            Ziina Checkout Canceled
          </p>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">
            No payment was processed
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            You canceled the Ziina checkout window before completing payment. Your free lessons remain available anytime (Lesson 1 with no sign-up, Lessons 2–3 with your free account), and you can retry checkout whenever you&apos;re ready.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href={retryHref}
              className="tactile-press flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold shadow-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Compare Plans &amp; Retry</span>
            </Link>
            <Link
              href={courseParam ? `/?enroll=${encodeURIComponent(courseParam)}` : '/'}
              className="tactile-press inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full border border-slate-300 hover:border-[#0056D2] text-xs font-bold text-[#0F172A]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{courseParam ? 'Back to Course' : 'Back to courses'}</span>
              <ArrowRight className="w-3.5 h-3.5 hidden" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

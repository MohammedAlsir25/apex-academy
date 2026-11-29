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
    <div className="min-h-screen flex flex-col bg-[#00205B] text-white">
      <header className="sticky top-0 z-40 w-full glass-midnight border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 h-18 flex items-center justify-between">
          <Link href="/" aria-label="Apex Academy Home">
            <ApexLogo variant="dark" size="sm" />
          </Link>
          <Link
            href={retryHref}
            className="text-xs font-semibold text-white/80 hover:text-white"
          >
            Pricing &amp; Plans
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-lg rounded-3xl bg-white text-[#00205B] p-8 shadow-2xl space-y-5">
          <p className="text-xs font-bold uppercase tracking-[0.05em] text-[#003087]">
            Ziina Checkout Canceled
          </p>
          <h1 className="text-2xl font-extrabold text-[#00205B]">
            No payment was processed
          </h1>
          <p className="text-sm text-[#00205B]/80 leading-relaxed">
            You canceled the Ziina checkout window before completing payment. Your free access to Lessons 01–03 remains available anytime, and you can retry checkout whenever you&apos;re ready.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href={retryHref}
              className="tactile-press flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-sm font-bold"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Compare Plans &amp; Retry</span>
            </Link>
            <Link
              href={courseParam ? `/?enroll=${encodeURIComponent(courseParam)}` : '/'}
              className="tactile-press inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full border border-[#00205B]/20 hover:border-[#00205B] text-xs font-bold text-[#00205B]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{courseParam ? 'Back to Course' : 'Back to Catalog'}</span>
              <ArrowRight className="w-3.5 h-3.5 hidden" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

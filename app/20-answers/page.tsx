import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SITE_OG_IMAGE } from '@/lib/seo';
import { ApexLogo } from '@/components/ApexLogo';
import { TwentyAnswersExercise } from '@/components/TwentyAnswersExercise';

const DESCRIPTION =
  'A free goal-setting exercise: pick a target role and timeframe, answer one question 20 different ways, choose your strongest answer, and download your plan. No signup — your answers stay private in your browser.';

export const metadata: Metadata = {
  title: '20 Answers: Write Your Way to a Plan',
  description: DESCRIPTION,
  alternates: {
    canonical: '/20-answers',
  },
  openGraph: {
    title: '20 Answers: Write Your Way to a Plan | Apex Academy',
    description: DESCRIPTION,
    url: '/20-answers',
    type: 'website',
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: '20 Answers: Write Your Way to a Plan | Apex Academy',
    description: DESCRIPTION,
    images: [SITE_OG_IMAGE.url],
  },
};

interface TwentyAnswersPageProps {
  searchParams: Promise<{ course?: string; track?: string }>;
}

export default async function TwentyAnswersPage({
  searchParams,
}: TwentyAnswersPageProps) {
  const { course, track } = await searchParams;
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] overflow-x-clip">
      {/* Static (not sticky) so the exercise progress bar can stick. */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-5">
            <Link href="/" aria-label="Apex Academy Home" className="shrink-0">
              <ApexLogo variant="light" size="sm" />
            </Link>
            <Link
              href="/courses"
              className="hidden items-center gap-1.5 text-xs font-semibold text-[#475569] transition-colors hover:text-[#0056D2] sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Courses</span>
            </Link>
          </div>
          <Link
            href="/signin"
            className="shrink-0 px-3 py-2 text-xs font-semibold text-[#334155] transition-colors hover:text-[#0056D2]"
          >
            Sign In
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-[820px] px-5 py-10 sm:px-6 sm:py-14">
          <TwentyAnswersExercise
            initialCourseId={course ?? null}
            initialTrack={track ?? null}
          />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-5 py-8 text-xs text-[#475569] sm:flex-row sm:items-center sm:px-6">
          <p>
            Apex Academy — 14 capstone courses across 3 pathways. Lesson 1 of
            every course is free, no signup.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 font-semibold">
            <Link href="/courses" className="hover:text-[#0056D2]">
              Courses
            </Link>
            <Link href="/pricing" className="hover:text-[#0056D2]">
              Pricing
            </Link>
            <a
              href="https://www.instagram.com/apex.academy.official"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#0056D2]"
            >
              @apex.academy.official
            </a>
            <a
              href="mailto:hello.apexacademyofficial@gmail.com"
              className="hover:text-[#0056D2]"
            >
              hello.apexacademyofficial@gmail.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

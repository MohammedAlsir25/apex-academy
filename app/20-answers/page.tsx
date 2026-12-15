import React from 'react';
import type { Metadata } from 'next';
import { SITE_OG_IMAGE } from '@/lib/seo';
import { Header } from '@/components/Header';
import { TwentyAnswersExercise } from '@/components/TwentyAnswersExercise';
import { Footer } from '@/components/Footer';

const DESCRIPTION =
  'Free goal-setting exercise: pick a target role, answer one question 20 ways, choose your strongest answer and download your plan. No sign-up.';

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
      <Header />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <h1 className="sr-only">20 Answers: write your way to a career plan</h1>
        <div className="mx-auto max-w-[820px] px-5 py-10 sm:px-6 sm:py-14">
          <TwentyAnswersExercise
            initialCourseId={course ?? null}
            initialTrack={track ?? null}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}

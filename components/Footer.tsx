'use client';

import React from 'react';
import Link from 'next/link';
import { ApexLogo } from './ApexLogo';
import { useCurrentUtcYear } from './FluidPrimitives';
import type { ActiveView } from './Header';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, SUPPORT_EMAIL } from '@/lib/seo';

interface FooterProps {
  /**
   * SPA view switcher on pages that host the portfolio/registry views
   * (homepage, catalogue). On standalone pages (course, pricing,
   * 20-answers) omit it and the footer links to `/?view=…` instead.
   */
  onNavigate?: (view: ActiveView, sectionId?: string) => void;
}

const linkClass =
  'tactile-press inline-flex min-h-[44px] items-center hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE264] rounded-sm';

export function Footer({ onNavigate }: FooterProps) {
  const currentYear = useCurrentUtcYear();
  return (
    <footer className="bg-[#00153D] border-t border-white/10 pt-12 pb-28 md:py-12 no-print">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row items-start justify-between gap-8">
          <div>
            <ApexLogo variant="dark" size="sm" />
            <p className="mt-3 text-xs text-white/80 max-w-sm leading-relaxed">
              14 project-based courses across 3 career pathways. Lesson 1 is free
              with no sign-up, Lessons 2–3 are free with an account, and Lessons
              4–12 are paid. Complete a pathway to earn its diploma.
            </p>
            <p className="mt-3 text-xs text-white/80">
              Questions or need help? Email{' '}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-semibold text-white underline decoration-white/40 underline-offset-2 hover:decoration-white break-all"
              >
                {SUPPORT_EMAIL}
              </a>
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs font-medium text-white/85"
          >
            <Link href="/courses" className={linkClass}>
              All Courses
            </Link>
            <Link href="/courses#catalog" className={linkClass}>
              Career Pathways
            </Link>
            <Link href="/pricing" className={linkClass}>
              Pricing &amp; Plans
            </Link>
            <Link href="/20-answers" className={linkClass}>
              20 Answers Exercise
            </Link>
            {onNavigate ? (
              <button
                type="button"
                onClick={() => onNavigate('certificates')}
                className={`${linkClass} cursor-pointer`}
              >
                Certificate Registry
              </button>
            ) : (
              <Link href="/?view=certificates" className={linkClass}>
                Certificate Registry
              </Link>
            )}
            <Link href="/#sample-capstone" className={linkClass}>
              Sample final project
            </Link>
            {onNavigate ? (
              <button
                type="button"
                onClick={() => onNavigate('home', 'faq')}
                className={`${linkClass} cursor-pointer`}
              >
                FAQ
              </button>
            ) : (
              <Link href="/#faq" className={linkClass}>
                FAQ
              </Link>
            )}
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className={linkClass}
            >
              Instagram {INSTAGRAM_HANDLE}
            </a>
            <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>
              Support Email
            </a>
          </nav>
        </div>

        <p className="text-xs text-white/70">
          &copy; {currentYear} Apex Academy. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

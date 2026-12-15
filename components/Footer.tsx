'use client';

import React from 'react';
import Link from 'next/link';
import { ApexLogo } from './ApexLogo';
import { useCurrentUtcYear } from './FluidPrimitives';
import type { ActiveView } from './Header';

interface FooterProps {
  onNavigate: (view: ActiveView, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const currentYear = useCurrentUtcYear();
  return (
    <footer className="bg-[#00153D] border-t border-white/10 pt-12 pb-28 md:py-12 no-print">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <ApexLogo variant="dark" size="sm" />
          <p className="mt-3 text-xs text-white/75 max-w-sm leading-relaxed">
            Interactive code sandboxes and 12-lesson capstones across Full-Stack
            Web, Python, Cybersecurity, SQL, Financial Modeling, AI, Agile PM,
            UI/UX, and Digital Growth.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-white/80">
          <Link href="/courses" className="tactile-press hover:text-white">
            All Courses
          </Link>
          <button
            type="button"
            onClick={() => onNavigate('home', 'scaffolding')}
            className="tactile-press hover:text-white cursor-pointer"
          >
            Scaffolding Methodology
          </button>
          <button
            type="button"
            onClick={() => onNavigate('portfolio')}
            className="tactile-press hover:text-white cursor-pointer"
          >
            Student Portfolio
          </button>
          <button
            type="button"
            onClick={() => onNavigate('certificates')}
            className="tactile-press hover:text-white cursor-pointer"
          >
            Verified Certificates
          </button>
          <Link href="/pricing" className="tactile-press hover:text-white">
            Pricing &amp; Plans
          </Link>
          <Link href="/pricing#business" className="tactile-press hover:text-white">
            Teams &amp; Hiring
          </Link>
          <a
            href="https://www.instagram.com/apex.academy.official"
            target="_blank"
            rel="noreferrer"
            className="tactile-press hover:text-white"
          >
            Instagram
          </a>
          <button
            type="button"
            onClick={() => onNavigate('home', 'faq')}
            className="tactile-press hover:text-white cursor-pointer"
          >
            FAQ
          </button>
        </div>

        <p className="text-xs text-white/55">
          &copy; {currentYear} Apex Academy. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

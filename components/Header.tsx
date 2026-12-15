'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { ApexLogo } from './ApexLogo';
import { SPRING_CRITICALLY_DAMPED, SPRING_SNAPPY } from './FluidPrimitives';

export type ActiveView = 'home' | 'portfolio' | 'certificates';

interface HeaderProps {
  activeView: ActiveView;
  currentRoute?: 'home' | 'courses';
  onNavigate: (view: ActiveView, sectionId?: string) => void;
  onOpenAccount: () => void;
  enrolledCount: number;
  learnerName: string;
  isAuthenticated: boolean;
}

export function Header({
  activeView,
  currentRoute = 'home',
  onNavigate,
  onOpenAccount,
  enrolledCount,
  isAuthenticated,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (view: ActiveView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, sectionId);
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full glass-daylight border-b border-slate-200/90 no-print">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 md:h-18 flex items-center justify-between gap-6 md:gap-8">
        {/* Zone 1: Brand Mark */}
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="tactile-press min-h-[44px] flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0056D2] rounded-sm cursor-pointer"
          aria-label="Apex Academy Home"
        >
          <ApexLogo variant="light" size="sm" />
        </button>

        {/* Zone 2: Clean Single-Line Nav Links with Spring Underline */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-700"
          aria-label="Primary Navigation"
        >
          <Link
            href="/courses"
            onClick={() => setMobileMenuOpen(false)}
            className={`tactile-press relative whitespace-nowrap shrink-0 py-2.5 hover:text-[#0056D2] ${
              currentRoute === 'courses' ? 'text-[#0056D2] font-semibold' : ''
            }`}
          >
            <span>Courses</span>
            {currentRoute === 'courses' && (
              <motion.span
                layoutId="header-nav-indicator"
                transition={SPRING_CRITICALLY_DAMPED}
                className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#0056D2]"
              />
            )}
          </Link>
          <button
            type="button"
            onClick={() => handleLink('home', 'how-it-works')}
            className="tactile-press relative whitespace-nowrap shrink-0 py-2.5 cursor-pointer hover:text-[#0056D2]"
          >
            How it works
          </button>
          <button
            type="button"
            onClick={() => handleLink('portfolio')}
            className={`tactile-press relative whitespace-nowrap shrink-0 py-2.5 cursor-pointer hover:text-[#0056D2] ${
              activeView === 'portfolio' ? 'text-[#0056D2] font-semibold' : ''
            }`}
          >
            <span>Portfolio</span>
            {activeView === 'portfolio' && (
              <motion.span
                layoutId="header-nav-indicator"
                transition={SPRING_CRITICALLY_DAMPED}
                className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#0056D2]"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => handleLink('certificates')}
            className={`tactile-press relative whitespace-nowrap shrink-0 py-2.5 cursor-pointer hover:text-[#0056D2] ${
              activeView === 'certificates' ? 'text-[#0056D2] font-semibold' : ''
            }`}
          >
            <span>Certificates</span>
            {activeView === 'certificates' && (
              <motion.span
                layoutId="header-nav-indicator"
                transition={SPRING_CRITICALLY_DAMPED}
                className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#0056D2]"
              />
            )}
          </button>
          <Link
            href="/pricing"
            className="tactile-press relative whitespace-nowrap shrink-0 py-2.5 hover:text-[#0056D2]"
          >
            Pricing
          </Link>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={onOpenAccount}
              className="tactile-press hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2] shadow-[0_6px_18px_rgba(0,86,210,0.22)]"
            >
              {enrolledCount > 0 ? `My Learning (${enrolledCount})` : 'Account'}
            </button>
          ) : (
            <Link
              href="/signin"
              className="tactile-press hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2] shadow-[0_6px_18px_rgba(0,86,210,0.22)]"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="tactile-press md:hidden w-11 h-11 inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Frosted Daylight Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={SPRING_SNAPPY}
            id="mobile-navigation"
            className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-3 shadow-lg"
          >
            <div className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
              <Link
                href="/courses"
                onClick={() => setMobileMenuOpen(false)}
                className={`tactile-press text-left min-h-[44px] flex items-center py-2.5 px-2.5 rounded-lg hover:bg-slate-100 hover:text-[#0056D2] ${
                  currentRoute === 'courses' ? 'text-[#0056D2] font-bold bg-blue-50/60' : ''
                }`}
              >
                Courses
              </Link>
              <button
                type="button"
                onClick={() => handleLink('home', 'how-it-works')}
                className="tactile-press text-left min-h-[44px] flex items-center py-2.5 px-2.5 rounded-lg hover:bg-slate-100 hover:text-[#0056D2] cursor-pointer"
              >
                How it works
              </button>
              <button
                type="button"
                onClick={() => handleLink('portfolio')}
                className={`tactile-press text-left min-h-[44px] flex items-center py-2.5 px-2.5 rounded-lg hover:bg-slate-100 hover:text-[#0056D2] cursor-pointer ${
                  activeView === 'portfolio' ? 'text-[#0056D2] font-bold bg-blue-50/60' : ''
                }`}
              >
                Portfolio
              </button>
              <button
                type="button"
                onClick={() => handleLink('certificates')}
                className={`tactile-press text-left min-h-[44px] flex items-center py-2.5 px-2.5 rounded-lg hover:bg-slate-100 hover:text-[#0056D2] cursor-pointer ${
                  activeView === 'certificates' ? 'text-[#0056D2] font-bold bg-blue-50/60' : ''
                }`}
              >
                Certificates
              </button>
              <Link
                href="/pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="tactile-press text-left min-h-[44px] flex items-center py-2.5 px-2.5 rounded-lg hover:bg-slate-100 hover:text-[#0056D2]"
              >
                Pricing
              </Link>
            </div>
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAccount();
                }}
                className="tactile-press w-full min-h-[44px] py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold cursor-pointer"
              >
                {enrolledCount > 0 ? `My Learning (${enrolledCount})` : 'Account'}
              </button>
            ) : (
              <Link
                href="/signin"
                onClick={() => setMobileMenuOpen(false)}
                className="tactile-press flex min-h-[44px] items-center justify-center w-full py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold text-center"
              >
                Sign In
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

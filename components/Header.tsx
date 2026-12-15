'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { ApexLogo } from './ApexLogo';
import { SPRING_SNAPPY } from './FluidPrimitives';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';

export type ActiveView = 'home' | 'portfolio' | 'certificates';

interface HeaderProps {
  activeView?: ActiveView;
  /** @deprecated Active state is derived from the pathname now. */
  currentRoute?: 'home' | 'courses';
  /** SPA view switcher, only on pages that host those views (homepage, catalogue). */
  onNavigate?: (view: ActiveView, sectionId?: string) => void;
  onOpenAccount?: () => void;
  enrolledCount?: number;
  learnerName?: string;
  /** Omit to let the header detect the session itself (standalone pages). */
  isAuthenticated?: boolean;
}

const NAV_ITEMS = [
  { label: 'Courses', href: '/courses', match: (p: string) => p.startsWith('/courses') },
  { label: 'Pricing', href: '/pricing', match: (p: string) => p.startsWith('/pricing') },
  { label: '20 Answers', href: '/20-answers', match: (p: string) => p.startsWith('/20-answers') },
  { label: 'Verify', href: '/verify', match: (p: string) => p.startsWith('/verify') },
  { label: 'FAQ', href: '/#faq', match: () => false },
] as const;

/**
 * The one site header, used on every page: logo, Courses / Pricing /
 * 20 Answers / Verify / FAQ, Sign in (or My Learning), and the same set
 * behind a hamburger on mobile.
 */
export function Header({
  activeView = 'home',
  onNavigate,
  onOpenAccount,
  enrolledCount = 0,
  isAuthenticated,
}: HeaderProps) {
  const pathname = usePathname() ?? '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [detectedAuth, setDetectedAuth] = useState<boolean | null>(null);
  const authed = isAuthenticated ?? detectedAuth ?? false;

  useEffect(() => {
    if (isAuthenticated !== undefined) return;
    let active = true;
    void (async () => {
      try {
        const raw = window.localStorage.getItem('apex_preview_session_v1');
        if (raw && (JSON.parse(raw) as { userId?: string }).userId) {
          if (active) setDetectedAuth(true);
          return;
        }
      } catch {
        // fall through to Supabase check
      }
      const supabase = getSupabaseClient();
      if (!supabase || !isSupabaseConfigured) {
        if (active) setDetectedAuth(false);
        return;
      }
      try {
        const { data } = await supabase.auth.getSession();
        if (active) setDetectedAuth(Boolean(data.session?.user));
      } catch {
        if (active) setDetectedAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  // Close the mobile menu whenever the route changes.
  const [menuPathname, setMenuPathname] = useState(pathname);
  if (pathname !== menuPathname) {
    setMenuPathname(pathname);
    setMobileMenuOpen(false);
  }

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const close = () => setMobileMenuOpen(false);

  // On the homepage SPA, logo/FAQ switch the view back home first;
  // everywhere else they are ordinary links.
  const handleHome = (e: React.MouseEvent) => {
    close();
    if (onNavigate && pathname === '/') {
      e.preventDefault();
      onNavigate('home');
    }
  };
  const handleFaq = (e: React.MouseEvent) => {
    close();
    if (onNavigate && pathname === '/') {
      e.preventDefault();
      onNavigate('home', 'faq');
    }
  };
  const handlePortfolio = (e: React.MouseEvent) => {
    close();
    if (onNavigate) {
      e.preventDefault();
      onNavigate('portfolio');
    }
  };

  const desktopLinkClass = (active: boolean) =>
    `tactile-press relative inline-flex items-center justify-center min-h-[44px] min-w-[44px] whitespace-nowrap shrink-0 py-2.5 rounded-sm hover:text-[#0056D2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0056D2] ${
      active ? 'text-[#0056D2] font-semibold' : ''
    }`;
  const mobileLinkClass = (active: boolean) =>
    `tactile-press text-left min-h-[44px] flex items-center py-2.5 px-2.5 rounded-lg hover:bg-slate-100 hover:text-[#0056D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2] ${
      active ? 'text-[#0056D2] font-bold bg-blue-50/60' : ''
    }`;

  const accountLabel = enrolledCount > 0 ? `My Learning (${enrolledCount})` : 'Account';
  const accountClass =
    'tactile-press hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2] shadow-[0_6px_18px_rgba(0,86,210,0.22)]';
  const mobileAccountClass =
    'tactile-press flex min-h-[44px] items-center justify-center w-full py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold text-center cursor-pointer';

  return (
    <header className="sticky top-0 z-40 w-full glass-daylight border-b border-slate-200/90 no-print">
      <div className="max-w-[1280px] mx-auto px-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 h-16 md:h-[72px] flex items-center justify-between gap-6 md:gap-8">
        <Link
          href="/"
          onClick={handleHome}
          className="tactile-press min-h-[44px] flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0056D2] rounded-sm"
        >
          <ApexLogo variant="light" size="sm" />
          <span className="sr-only">home</span>
        </Link>

        <nav
          className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-700"
          aria-label="Primary Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={item.label === 'FAQ' ? handleFaq : close}
                aria-current={active ? 'page' : undefined}
                className={desktopLinkClass(active)}
              >
                <span>{item.label}</span>
                {active && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#0056D2]" />
                )}
              </Link>
            );
          })}
          {authed && (
            <Link
              href="/?view=portfolio"
              onClick={handlePortfolio}
              aria-current={activeView === 'portfolio' ? 'page' : undefined}
              className={desktopLinkClass(activeView === 'portfolio')}
            >
              <span>Portfolio</span>
              {activeView === 'portfolio' && (
                <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#0056D2]" />
              )}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {authed ? (
            onOpenAccount ? (
              <button type="button" onClick={onOpenAccount} className={accountClass}>
                {accountLabel}
              </button>
            ) : (
              <Link href="/?view=portfolio" className={accountClass}>
                My Learning
              </Link>
            )
          ) : (
            <Link href="/signin" className={accountClass}>
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="tactile-press md:hidden w-11 h-11 inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2]"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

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
            <nav
              className="flex flex-col gap-1.5 text-sm font-medium text-slate-700"
              aria-label="Mobile Navigation"
            >
              {NAV_ITEMS.map((item) => {
                const active = item.match(pathname);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={item.label === 'FAQ' ? handleFaq : close}
                    aria-current={active ? 'page' : undefined}
                    className={mobileLinkClass(active)}
                  >
                    {item.label}
                  </Link>
                );
              })}
              {authed && (
                <Link
                  href="/?view=portfolio"
                  onClick={handlePortfolio}
                  aria-current={activeView === 'portfolio' ? 'page' : undefined}
                  className={mobileLinkClass(activeView === 'portfolio')}
                >
                  Portfolio
                </Link>
              )}
            </nav>
            {authed ? (
              onOpenAccount ? (
                <button
                  type="button"
                  onClick={() => {
                    close();
                    onOpenAccount();
                  }}
                  className={mobileAccountClass}
                >
                  {accountLabel}
                </button>
              ) : (
                <Link href="/?view=portfolio" onClick={close} className={mobileAccountClass}>
                  My Learning
                </Link>
              )
            ) : (
              <Link href="/signin" onClick={close} className={mobileAccountClass}>
                Sign In
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

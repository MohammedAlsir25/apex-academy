import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'That page does not exist. Browse Apex Academy project-based courses or try Lesson 1 free.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header />
      <main id="main-content" tabIndex={-1} className="flex flex-1 items-center justify-center px-6 py-20">
        <div className="max-w-xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.08em] text-[#0056D2]">404</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">
            This page does not exist
          </h1>
          <p className="mt-4 leading-relaxed text-[#475569]">
            The link may be old or mistyped. Browse the 14 project-based courses,
            or start Lesson 1 free with no sign-up.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/courses"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#0056D2] px-6 font-bold text-white hover:bg-[#0047B3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2]"
            >
              Browse all courses
            </Link>
            <Link
              href="/pricing"
              className="inline-flex min-h-[44px] items-center rounded-full border border-slate-300 bg-white px-6 font-bold text-[#0F172A] hover:border-[#0056D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2]"
            >
              See pricing
            </Link>
            <Link
              href="/verify"
              className="inline-flex min-h-[44px] items-center rounded-full border border-slate-300 bg-white px-6 font-bold text-[#0F172A] hover:border-[#0056D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2]"
            >
              Verify a certificate
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

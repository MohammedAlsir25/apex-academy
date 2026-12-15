import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthExperience } from '@/components/AuthExperience';
import { SITE_OG_IMAGE } from '@/lib/seo';
import BoxLoader from '@/components/ui/box-loader';

const SIGNUP_DESCRIPTION =
  'Create a free Apex Academy account to unlock Lessons 2–3 free (Lesson 1 needs no sign-up), save your work across devices, and earn verified certificates.';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Create Account',
  description: SIGNUP_DESCRIPTION,
  alternates: {
    canonical: '/signup',
  },
  openGraph: {
    title: 'Create Account | Apex Academy',
    description: SIGNUP_DESCRIPTION,
    url: '/signup',
    type: 'website',
    images: [SITE_OG_IMAGE],
  },
};

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen apple-glass-overlay flex items-center justify-center p-6">
          <BoxLoader />
        </div>
      }
    >
      <AuthExperience mode="signup" />
    </Suspense>
  );
}

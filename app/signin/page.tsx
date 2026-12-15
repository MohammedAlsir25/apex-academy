import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthExperience } from '@/components/AuthExperience';
import { SITE_OG_IMAGE } from '@/lib/seo';
import BoxLoader from '@/components/ui/box-loader';

const SIGNIN_DESCRIPTION =
  'Sign in to Apex Academy to continue your 14 project-based courses, save practice workspace progress, and verify earned credentials.';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Sign In',
  description: SIGNIN_DESCRIPTION,
  alternates: {
    canonical: '/signin',
  },
  openGraph: {
    title: 'Sign In | Apex Academy',
    description: SIGNIN_DESCRIPTION,
    url: '/signin',
    type: 'website',
    images: [SITE_OG_IMAGE],
  },
};

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen apple-glass-overlay flex items-center justify-center p-6">
          <BoxLoader />
        </div>
      }
    >
      <AuthExperience mode="signin" />
    </Suspense>
  );
}

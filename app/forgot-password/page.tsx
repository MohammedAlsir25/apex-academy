import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthExperience } from '@/components/AuthExperience';
import BoxLoader from '@/components/ui/box-loader';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Reset Password — Apex Academy',
  description: 'Request a secure password reset link for your Apex Academy account.',
};

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen apple-glass-overlay flex items-center justify-center p-6">
          <BoxLoader />
        </div>
      }
    >
      <AuthExperience mode="forgot-password" />
    </Suspense>
  );
}

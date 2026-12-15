import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { CheckoutCancelView } from '@/components/CheckoutCancelView';
import BoxLoader from '@/components/ui/box-loader';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Checkout Canceled | Apex Academy',
  description: 'Your Ziina checkout was canceled. Return to plans, or keep learning: Lesson 1 is free with no sign-up, Lessons 2–3 are free with a free account, and Lessons 4–12 are paid.',
};

export default function CheckoutCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen apple-glass-overlay flex items-center justify-center p-6">
          <BoxLoader />
        </div>
      }
    >
      <CheckoutCancelView />
    </Suspense>
  );
}

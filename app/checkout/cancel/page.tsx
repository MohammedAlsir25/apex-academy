import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { CheckoutCancelView } from '@/components/CheckoutCancelView';
import BoxLoader from '@/components/ui/box-loader';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Checkout Canceled | Apex Academy',
  description: 'Your Ziina checkout was canceled. Return to plans or continue learning Lessons 01–03 free.',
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

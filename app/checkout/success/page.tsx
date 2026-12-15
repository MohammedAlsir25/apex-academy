import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { CheckoutSuccessView } from '@/components/CheckoutSuccessView';
import BoxLoader from '@/components/ui/box-loader';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Checkout Confirmed | Apex Academy',
  description: 'Verify your Ziina checkout and unlock your Apex Academy workspace access.',
};

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen apple-glass-overlay flex items-center justify-center p-6">
          <BoxLoader />
        </div>
      }
    >
      <CheckoutSuccessView />
    </Suspense>
  );
}

import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { CheckoutSuccessView } from '@/components/CheckoutSuccessView';

export const metadata: Metadata = {
  title: 'Checkout Confirmed | Apex Academy',
  description: 'Verify your Ziina checkout and unlock your Apex Academy workspace access.',
};

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#00205B] text-white flex items-center justify-center text-sm">
          Confirming your Ziina checkout...
        </div>
      }
    >
      <CheckoutSuccessView />
    </Suspense>
  );
}

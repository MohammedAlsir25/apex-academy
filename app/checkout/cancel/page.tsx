import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { CheckoutCancelView } from '@/components/CheckoutCancelView';

export const metadata: Metadata = {
  title: 'Checkout Canceled | Apex Academy',
  description: 'Your Ziina checkout was canceled. Return to plans or continue learning Lessons 01–03 free.',
};

export default function CheckoutCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex items-center justify-center text-sm">
          Loading...
        </div>
      }
    >
      <CheckoutCancelView />
    </Suspense>
  );
}

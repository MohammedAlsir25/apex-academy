import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { PricingHub } from '@/components/PricingHub';
import BoxLoader from '@/components/ui/box-loader';

export const metadata: Metadata = {
  title: 'Apex Plus & Pricing | Apex Academy',
  description:
    'Start your 7-day free trial on Apex Plus ($49/mo or $299/yr) for all 14 capstone courses and unlimited verified certificates, plus Team & Employer plans via Ziina Checkout.',
};

export default function PricingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen apple-glass-overlay flex items-center justify-center p-6">
          <BoxLoader />
        </div>
      }
    >
      <PricingHub />
    </Suspense>
  );
}

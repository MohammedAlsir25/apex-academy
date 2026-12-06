import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { PricingHub } from '@/components/PricingHub';

export const metadata: Metadata = {
  title: 'Pricing & Plans | Apex Academy',
  description:
    'Start free with Lessons 01–03 across all 14 courses. Upgrade with Apex Pro, Single Course Lifetime, Track Bundles, Paid Certificate Passes, or Team Plans via Ziina Checkout.',
};

export default function PricingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex items-center justify-center text-sm">
          Loading pricing &amp; plans...
        </div>
      }
    >
      <PricingHub />
    </Suspense>
  );
}

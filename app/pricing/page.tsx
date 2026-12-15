import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { PricingHub } from '@/components/PricingHub';
import { SITE_OG_IMAGE } from '@/lib/seo';
import BoxLoader from '@/components/ui/box-loader';

const PRICING_DESCRIPTION =
  'Apex Plus covers Lessons 4–12 in all 14 courses. Start with a 7-day free trial (free account, no card upfront; it expires with no charge), or pay once at the Founding Cohort price: 109 AED ($29) for 31 days or 549 AED ($149) for 366 days — first 100 paying students or until 31 March 2027. Nothing auto-renews. Lesson 1 is free with no sign-up and Lessons 2–3 are free with a free account.';

export const metadata: Metadata = {
  title: 'Apex Plus & Pricing',
  description: PRICING_DESCRIPTION,
  alternates: {
    canonical: '/pricing',
  },
  openGraph: {
    title: 'Apex Plus & Pricing | Apex Academy',
    description: PRICING_DESCRIPTION,
    url: '/pricing',
    type: 'website',
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Apex Plus & Pricing | Apex Academy',
    description: PRICING_DESCRIPTION,
    images: [SITE_OG_IMAGE.url],
  },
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

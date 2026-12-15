import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { PricingHub } from '@/components/PricingHub';
import { SITE_OG_IMAGE } from '@/lib/seo';
import BoxLoader from '@/components/ui/box-loader';

const PRICING_DESCRIPTION =
  'Start a 7-day free trial on Apex Plus for all 14 capstone courses across 3 career pathways, with unlimited verified certificates, or choose team seats.';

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

import React from 'react';
import type { Metadata } from 'next';
import { SITE_OG_IMAGE } from '@/lib/seo';
import { VerifyClient } from '@/components/VerifyClient';

const DESCRIPTION =
  'Check any Apex Academy certificate by its credential ID. Every issued certificate can be looked up here — no account needed.';

export const metadata: Metadata = {
  title: 'Verify a Certificate',
  description: DESCRIPTION,
  alternates: { canonical: '/verify' },
  openGraph: {
    title: 'Verify a Certificate | Apex Academy',
    description: DESCRIPTION,
    url: '/verify',
    type: 'website',
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Verify a Certificate | Apex Academy',
    description: DESCRIPTION,
    images: [SITE_OG_IMAGE.url],
  },
};

interface VerifyPageProps {
  searchParams: Promise<{ code?: string; id?: string; verify?: string }>;
}

export default async function VerifyPage({ searchParams }: VerifyPageProps) {
  const { code, id, verify } = await searchParams;
  return (
    <>
      <h1 className="sr-only">Verify an Apex Academy certificate</h1>
      <VerifyClient initialCode={code ?? id ?? verify ?? null} />
    </>
  );
}

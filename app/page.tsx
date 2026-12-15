import type { Metadata } from 'next';
import { ApexAcademyApp } from '@/components/ApexAcademyApp';
import { SITE_DESCRIPTION, SITE_OG_IMAGE, SITE_TITLE_DEFAULT } from '@/lib/seo';

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE_DEFAULT },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: SITE_TITLE_DEFAULT,
    description: SITE_DESCRIPTION,
    url: '/',
    type: 'website',
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE_DEFAULT,
    description: SITE_DESCRIPTION,
    images: [SITE_OG_IMAGE.url],
  },
};

export default function HomePage() {
  return <ApexAcademyApp />;
}

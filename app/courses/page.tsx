import React from 'react';
import type { Metadata } from 'next';
import { TRACK_FILTERS } from '@/lib/catalog-index';
import type { DisciplineTrack } from '@/lib/curriculum-types';
import { SITE_OG_IMAGE, getSiteBaseUrl } from '@/lib/seo';
import { COURSE_CATALOG } from '@/lib/catalog-index';
import { CoursesDirectoryClient } from '@/components/CoursesDirectoryClient';

const COURSES_DESCRIPTION =
  'Browse 14 project-based courses in 3 career pathways. Build a final project lesson by lesson — Lesson 1 is free with no sign-up.';

export const metadata: Metadata = {
  title: 'Project-Based Courses for Beginners',
  description: COURSES_DESCRIPTION,
  alternates: {
    canonical: '/courses',
  },
  openGraph: {
    title: 'Project-Based Courses for Beginners | Apex Academy',
    description: COURSES_DESCRIPTION,
    url: '/courses',
    type: 'website',
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'All Courses | Apex Academy',
    description: COURSES_DESCRIPTION,
    images: [SITE_OG_IMAGE.url],
  },
};

interface CoursesPageProps {
  searchParams: Promise<{ track?: string }>;
}

export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  const { track } = await searchParams;
  const matchedTrack = TRACK_FILTERS.find(
    (filter): filter is 'All Pathways' | DisciplineTrack => filter === track
  );

  const baseUrl = getSiteBaseUrl();
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Apex Academy project-based courses',
    numberOfItems: COURSE_CATALOG.length,
    itemListElement: COURSE_CATALOG.map((course, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: course.title,
      url: `${baseUrl}/courses/${course.slug}`,
    })),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(itemList).replace(/</g, '\\u003c'),
        }}
      />
      <CoursesDirectoryClient initialTrack={matchedTrack ?? 'All Pathways'} />
    </>
  );
}

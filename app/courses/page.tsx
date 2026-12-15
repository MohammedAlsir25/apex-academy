import React from 'react';
import type { Metadata } from 'next';
import { TRACK_FILTERS } from '@/lib/catalog-index';
import type { DisciplineTrack } from '@/lib/curriculum-types';
import { SITE_OG_IMAGE } from '@/lib/seo';
import { CoursesDirectoryClient } from '@/components/CoursesDirectoryClient';

const COURSES_DESCRIPTION =
  '14 project-based courses across 3 career pathways. Lesson 1 is free with no sign-up, Lessons 2–3 are free with a free account, and Lessons 4–12 are paid.';

export const metadata: Metadata = {
  title: 'All Courses',
  description: COURSES_DESCRIPTION,
  alternates: {
    canonical: '/courses',
  },
  openGraph: {
    title: 'All Courses | Apex Academy',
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

  return <CoursesDirectoryClient initialTrack={matchedTrack ?? 'All Pathways'} />;
}

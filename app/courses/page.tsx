import React from 'react';
import type { Metadata } from 'next';
import { TRACK_FILTERS } from '@/lib/catalog-index';
import type { DisciplineTrack } from '@/lib/curriculum-types';
import { CoursesDirectoryClient } from '@/components/CoursesDirectoryClient';

export const metadata: Metadata = {
  title: 'All Courses | Apex Academy',
  description:
    'Browse all 14 interactive capstone courses across Engineering & AI, Data & SQL, and Design & Growth with free Lesson 1 previews and verified certificates.',
  openGraph: {
    title: 'All Courses | Apex Academy',
    description:
      'Browse all 14 interactive capstone courses across Engineering & AI, Data & SQL, and Design & Growth.',
    type: 'website',
  },
};

interface CoursesPageProps {
  searchParams: Promise<{ track?: string }>;
}

export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  const { track } = await searchParams;
  const matchedTrack = TRACK_FILTERS.find(
    (filter): filter is 'All Tracks' | DisciplineTrack => filter === track
  );

  return <CoursesDirectoryClient initialTrack={matchedTrack ?? 'All Tracks'} />;
}

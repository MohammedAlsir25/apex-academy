import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { COURSE_CATALOG, getCourseSummaryBySlug } from '@/lib/catalog-index';
import { getCourseThumbnail } from '@/lib/course-assets';
import { LessonOneClient } from '@/components/LessonOneClient';
import { stripInlineMarkdown } from '@/lib/inline-markdown';

interface LessonOnePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return COURSE_CATALOG.map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({ params }: LessonOnePageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourseSummaryBySlug(slug);
  if (!course) {
    return {
      title: 'Lesson Not Found',
      description: 'Explore project-based courses at Apex Academy.',
    };
  }
  const lessonOne = course.modulesMeta[0];
  const title = `Lesson 1 (Free): ${lessonOne?.title ?? course.title} — ${course.title}`;
  const description = stripInlineMarkdown(
    `Try Lesson 1 of ${course.title} free, no sign-up. ${lessonOne?.lessonSummary ?? course.subtitle}`
  );
  const thumb = getCourseThumbnail(course);
  const thumbUrl = typeof thumb === 'string' ? thumb : thumb.src;
  return {
    title,
    description: description.length > 160 ? `${description.slice(0, 157)}...` : description,
    alternates: { canonical: `/courses/${course.slug}/lesson/1` },
    openGraph: {
      title: `${title} | Apex Academy`,
      description,
      url: `/courses/${course.slug}/lesson/1`,
      type: 'website',
      images: [{ url: thumbUrl, width: 1200, height: 896, alt: `${course.title} course cover` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Apex Academy`,
      description,
      images: [thumbUrl],
    },
  };
}

export default async function LessonOnePage({ params }: LessonOnePageProps) {
  const { slug } = await params;
  const course = getCourseSummaryBySlug(slug);
  if (!course) {
    notFound();
  }
  return (
    <>
      <h1 className="sr-only">
        Lesson 1 (free): {course.modulesMeta[0]?.title ?? course.title} — {course.title}
      </h1>
      <LessonOneClient slug={slug} />
    </>
  );
}

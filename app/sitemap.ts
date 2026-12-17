import type { MetadataRoute } from 'next';
import { COURSES } from '@/lib/curriculum';
import { getSiteBaseUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const normalizedBase = getSiteBaseUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: normalizedBase,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${normalizedBase}/courses`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: `${normalizedBase}/20-answers`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${normalizedBase}/verify`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${normalizedBase}/free-ai-certificates`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${normalizedBase}/pricing`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
  ];

  const courseRoutes: MetadataRoute.Sitemap = COURSES.map((course) => ({
    url: `${normalizedBase}/courses/${course.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const lessonOneRoutes: MetadataRoute.Sitemap = COURSES.map((course) => ({
    url: `${normalizedBase}/courses/${course.slug}/lesson/1`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...courseRoutes, ...lessonOneRoutes];
}

import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Apex Academy — Project-Based Capstone Learning',
    short_name: 'Apex Academy',
    description:
      'Master software engineering, AI, data science, cloud security, and product design through Project-Based Incremental Scaffolding and verified capstone portfolios.',
    start_url: '/',
    display: 'standalone',
    background_color: '#00205B',
    theme_color: '#00205B',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/brand/apex-academy-badge-midnight.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
      },
    ],
  };
}

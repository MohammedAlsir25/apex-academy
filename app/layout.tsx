import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Playfair_Display, IBM_Plex_Mono } from 'next/font/google';
import { FluidMotionProvider } from '@/components/FluidPrimitives';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const ibmMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-mono',
  display: 'swap',
});

const resolvedBaseUrl =
  process.env.APP_URL?.trim() ||
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  'https://apex-academy.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(resolvedBaseUrl),
  title: 'Apex Academy — Project-Based Capstone Learning',
  description:
    'Master software engineering, AI, data science, cloud security, and product design through Project-Based Incremental Scaffolding and verified capstone portfolios.',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '32x32' },
    ],
    shortcut: ['/icon.svg'],
    apple: [{ url: '/apple-icon', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'Apex Academy — Project-Based Capstone Learning',
    description:
      'Master software engineering, AI, data science, cloud security, and product design through Project-Based Incremental Scaffolding and verified capstone portfolios.',
    siteName: 'Apex Academy',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Apex Academy — Project-Based Capstone Learning',
    description:
      'Master software engineering, AI, data science, cloud security, and product design through Project-Based Incremental Scaffolding.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Apex Academy',
    url: resolvedBaseUrl,
    logo: `${resolvedBaseUrl.replace(/\/$/, '')}/brand/apex-academy-badge-midnight.svg`,
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${playfair.variable} ${ibmMono.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans antialiased selection:bg-[#0056D2] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(orgJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <FluidMotionProvider>{children}</FluidMotionProvider>
      </body>
    </html>
  );
}

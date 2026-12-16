import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Playfair_Display, IBM_Plex_Mono } from 'next/font/google';
import { FluidMotionProvider } from '@/components/FluidPrimitives';
import { AnalyticsTracker } from '@/components/AnalyticsTracker';
import {
  getSiteBaseUrl,
  INSTAGRAM_URL,
  SUPPORT_EMAIL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_OG_IMAGE,
  SITE_TAGLINE,
  SITE_TITLE_DEFAULT,
  SITE_TITLE_TEMPLATE,
} from '@/lib/seo';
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

const resolvedBaseUrl = getSiteBaseUrl();
const googleSiteVerification =
  process.env.GOOGLE_SITE_VERIFICATION?.trim() ||
  '97W_bTYpFS8mlhKbiKp8KDhW6TgpKDrhPaUSi4urmRA';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Required for env(safe-area-inset-*) to be non-zero on notched phones;
  // sticky bars/footer pad themselves with those insets. Zoom stays enabled.
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL(resolvedBaseUrl),
  applicationName: SITE_NAME,
  title: {
    default: SITE_TITLE_DEFAULT,
    template: SITE_TITLE_TEMPLATE,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'Apex Academy',
    'project-based learning',
    'software engineering final projects',
    'AI engineering courses',
    'interactive coding practice workspace',
    'verified tech certificates',
    'graded capstone courses',
    'tech data design courses Dubai',
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  verification: googleSiteVerification ? { google: googleSiteVerification } : undefined,
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '32x32' },
    ],
    shortcut: ['/icon.svg'],
    apple: [{ url: '/apple-icon', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: SITE_TITLE_DEFAULT,
    description: SITE_DESCRIPTION,
    url: resolvedBaseUrl,
    siteName: SITE_NAME,
    locale: 'en_US',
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'EducationalOrganization',
        '@id': `${resolvedBaseUrl}/#organization`,
        name: SITE_NAME,
        slogan: SITE_TAGLINE,
        url: resolvedBaseUrl,
        description: SITE_DESCRIPTION,
        logo: `${resolvedBaseUrl}/brand/apex-academy-badge-midnight.svg`,
        image: `${resolvedBaseUrl}${SITE_OG_IMAGE.url}`,
        email: SUPPORT_EMAIL,
        sameAs: [INSTAGRAM_URL],
      },
      {
        '@type': 'WebSite',
        '@id': `${resolvedBaseUrl}/#website`,
        url: resolvedBaseUrl,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        publisher: {
          '@id': `${resolvedBaseUrl}/#organization`,
        },
      },
    ],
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
            __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
          }}
        />
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <AnalyticsTracker />
        <FluidMotionProvider>{children}</FluidMotionProvider>
      </body>
    </html>
  );
}

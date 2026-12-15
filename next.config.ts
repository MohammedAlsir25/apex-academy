import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Allow access to remote image placeholder.
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**', // This allows any path under the hostname
      },
    ],
  },
  output: 'standalone',
  experimental: {
    optimizePackageImports: ['lucide-react', 'motion'],
  },
  async redirects() {
    return [
      // Certificate registry moved from the homepage SPA view to /verify.
      { source: '/registry', destination: '/verify', permanent: true },
      { source: '/certificates', destination: '/verify', permanent: true },
      { source: '/verify/:code', destination: '/verify?code=:code', permanent: false },
      {
        source: '/',
        has: [{ type: 'query', key: 'verify', value: '(?<code>.+)' }],
        destination: '/verify?code=:code',
        permanent: false,
      },
      {
        source: '/',
        has: [{ type: 'query', key: 'view', value: 'certificates' }],
        destination: '/verify',
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-DNS-Prefetch-Control', value: 'off' },
        ],
      },
    ];
  },
  webpack: (config, {dev}) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;

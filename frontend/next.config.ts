import type { NextConfig } from 'next';

/**
 * Configuração do Next.js.
 *
 * Habilita o modo `standalone` (imagem Docker enxuta), reforça cabeçalhos de
 * segurança e libera as origens de imagem usadas pela vitrine (MinIO via
 * proxy, host local de desenvolvimento e o serviço de placeholders do seed).
 */
const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  compress: true,
  serverExternalPackages: ['isomorphic-dompurify'],
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'http', hostname: 'minio' },
      { protocol: 'https', hostname: 'example.com' },
      { protocol: 'https', hostname: 'picsum.photos' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  async headers() {
    const csp = [
      "default-src 'self'",
      // Next.js requer unsafe-inline para hydration; unsafe-eval só em dev
      process.env.NODE_ENV === 'development'
        ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
        : "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://picsum.photos https://images.unsplash.com http://localhost:*",
      "font-src 'self' https://fonts.gstatic.com",
      // API REST + WebSocket do HMR em dev
      "connect-src 'self' http://localhost:* ws://localhost:* wss://localhost:*",
      "media-src 'self'",
      // Substitui X-Frame-Options: permite apenas same-origin (inclui /preview)
      "frame-ancestors 'self'",
      "object-src 'none'",
      "base-uri 'self'",
    ].join('; ');

    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Content-Security-Policy', value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;

import type { MetadataRoute } from 'next';

/** Origem pública do site. */
const SITE_URL = 'https://example.com';

/**
 * Gera o `robots.txt`.
 *
 * Libera a indexação da vitrine e bloqueia a área administrativa, além de
 * apontar para o sitemap.
 *
 * @returns Regras de rastreamento.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/admin',
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

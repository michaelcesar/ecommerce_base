import type { MetadataRoute } from 'next';

import { fetchProducts } from '@/services/products.service';

/** Origem pública do site, base para as URLs absolutas do sitemap. */
const SITE_URL = 'https://example.com';

/**
 * Gera o `sitemap.xml` dinamicamente.
 *
 * Combina as rotas estáticas com as fichas de produto ativas obtidas da API. A
 * busca é resiliente: se a API estiver indisponível no momento da geração,
 * retorna ao menos as rotas estáticas, evitando falha de build.
 *
 * @returns Entradas do sitemap.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: 'daily', priority: 1 },
  ];

  try {
    const page = await fetchProducts({ limit: 100 });
    const productRoutes: MetadataRoute.Sitemap = page.items.map((product) => ({
      url: `${SITE_URL}/produtos/${product.slug}`,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));
    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}

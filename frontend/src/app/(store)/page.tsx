import { HomeContent } from '@/components/organisms/HomeContent';
import type { CollectionSlide } from '@/components/organisms/CollectionsCarousel';
import { fetchActiveBanners } from '@/services/banners.service';
import { fetchCategories } from '@/services/categories.service';
import { fetchCollections } from '@/services/collections.service';
import { fetchProducts } from '@/services/products.service';

/**
 * Página inicial (vitrine).
 *
 * Server Component responsável por pré-carregar todos os dados que qualquer
 * template pode precisar. A composição de seções — que varia por template —
 * é delegada ao {@link HomeContent} (Client Component), que lê o template
 * ativo via contexto e monta a estrutura correta.
 *
 * Dados carregados:
 * - Categorias (todas)
 * - Coleções (até 30) + produtos de cada coleção em destaque (até 8)
 * - Banners ativos
 * - Produtos mais recentes (até 10, para DropSection e HomeProductGrid)
 */
export default async function HomePage() {
  const [categories, collections, banners, latestPage] = await Promise.all([
    fetchCategories(),
    fetchCollections(30),
    fetchActiveBanners(),
    fetchProducts({ limit: 10, sort: 'newest' }),
  ]);

  const featuredCollections = collections.filter((c) => c.isFeatured);

  const slides: CollectionSlide[] = await Promise.all(
    featuredCollections.map(async (collection) => {
      const page = await fetchProducts({
        collection: collection.slug,
        limit: 8,
        sort: 'newest',
      });
      return { collection, products: page.items };
    }),
  );

  const editorialCollections = collections.filter((c) => c.bannerUrl);

  return (
    <HomeContent
      categories={categories}
      slides={slides}
      editorialCollections={editorialCollections}
      banners={banners}
      latestProducts={latestPage?.items ?? []}
    />
  );
}

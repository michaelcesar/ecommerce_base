import type { CollectionSlide } from '@/components/organisms/CollectionsCarousel';
import { HomeContent } from '@/components/organisms/HomeContent';
import { AnnouncementBar } from '@/components/organisms/AnnouncementBar';
import { Footer } from '@/components/organisms/Footer';
import { Header } from '@/components/organisms/Header';
import { StoreClientProviders } from '@/components/organisms/StoreClientProviders';
import { TemplateProvider } from '@/contexts/template-context';
import { fetchActiveBanners } from '@/services/banners.service';
import { fetchCategories } from '@/services/categories.service';
import { fetchCollections } from '@/services/collections.service';
import { fetchProducts } from '@/services/products.service';
import { buildTemplateStyle, getTemplate } from '@/lib/templates';
import type { Banner } from '@/types/admin';
import type { Category, Collection, Product } from '@/types/catalog';

/**
 * Página de pré-visualização de template.
 *
 * Renderiza a vitrine completa com o template especificado via `?template=X`,
 * ignorando a configuração salva no tenant. Fora do grupo `(store)` para usar
 * seu próprio TemplateProvider sem conflito com o layout da vitrine.
 * Providers de estado cliente são compartilhados via {@link StoreClientProviders}.
 *
 * @param searchParams.template - ID do template a pré-visualizar.
 */
export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template: templateId } = await searchParams;
  const template = getTemplate(templateId);
  const themeStyle = buildTemplateStyle(template);

  let categories: Category[] = [];
  let slides: CollectionSlide[] = [];
  let editorialCollections: Collection[] = [];
  let banners: Banner[] = [];
  let latestProducts: Product[] = [];

  try {
    const [rawCategories, rawCollections, rawBanners, rawLatest] =
      await Promise.all([
        fetchCategories(),
        fetchCollections(30),
        fetchActiveBanners(),
        fetchProducts({ limit: 10, sort: 'newest' }),
      ]);

    categories = rawCategories;
    banners = rawBanners;
    latestProducts = rawLatest?.items ?? [];

    const featuredCollections = rawCollections.filter((c) => c.isFeatured);
    slides = await Promise.all(
      featuredCollections.map(async (collection) => {
        const page = await fetchProducts({
          collection: collection.slug,
          limit: 8,
          sort: 'newest',
        });
        return { collection, products: page.items };
      }),
    );
    editorialCollections = rawCollections.filter((c) => c.bannerUrl);
  } catch {
    /** API indisponível — preview renderiza com dados vazios. */
  }

  return (
    <TemplateProvider templateId={templateId}>
      {themeStyle && <style>{themeStyle}</style>}
      <StoreClientProviders>
        <AnnouncementBar />
        <Header />
        <main>
          <HomeContent
            categories={categories}
            slides={slides}
            editorialCollections={editorialCollections}
            banners={banners}
            latestProducts={latestProducts}
          />
        </main>
        <Footer />
      </StoreClientProviders>
    </TemplateProvider>
  );
}

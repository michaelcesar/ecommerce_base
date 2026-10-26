import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { Container } from '@/components/atoms/Container';
import { CatalogTopBar } from '@/components/molecules/CatalogTopBar';
import { RichText } from '@/components/molecules/RichText';
import { CatalogSidebar } from '@/components/organisms/CatalogSidebar';
import { ProductGrid } from '@/components/organisms/ProductGrid';
import { fetchCategories } from '@/services/categories.service';
import { fetchCollections } from '@/services/collections.service';
import {
  fetchProducts,
  type ProductFilters,
} from '@/services/products.service';
import { CatalogPagination } from '../../produtos/_components/CatalogPagination';

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const collections = await fetchCollections(100);
  const col = collections.find((c) => c.slug === slug);
  return {
    title: col?.name ?? 'Coleção',
    description: col?.description ?? `Produtos da coleção ${col?.name ?? slug}`,
  };
}

/**
 * Página de listagem de produtos de uma coleção (`/colecoes/[slug]`).
 *
 * Comportamento idêntico à página de categoria — filtra produtos por coleção,
 * exibe sidebar de filtros e paginação — mas usa `collection` como filtro.
 */
export default async function CollectionPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;

  const [categories, collections] = await Promise.all([
    fetchCategories(30),
    fetchCollections(100),
  ]);

  const collection = collections.find((c) => c.slug === slug);
  if (!collection) notFound();

  const filters: ProductFilters = {
    page: Number(sp.page ?? 1),
    limit: 16,
    collection: slug,
    sort: sp.sort as ProductFilters['sort'],
    search: sp.search,
    sizes: sp.sizes,
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
  };

  const productsPage = await fetchProducts(filters);

  return (
    <Container as="main" className="py-10">
      <div className="mb-8">
        <p className="app-eyebrow mb-1">Coleção</p>
        <h1 className="text-3xl font-bold tracking-tight">{collection.name}</h1>
        {collection.description && (
          <RichText
            html={collection.description}
            className="mt-2 max-w-xl text-sm text-muted-foreground"
          />
        )}
      </div>

      <div className="flex gap-10">
        <aside className="hidden w-52 shrink-0 lg:block">
          <Suspense>
            <CatalogSidebar categories={categories} collections={collections} />
          </Suspense>
        </aside>

        <div className="min-w-0 flex-1">
          <Suspense>
            <CatalogTopBar
              total={productsPage.meta.total}
              categories={categories}
            />
          </Suspense>

          <div className="mt-7">
            <ProductGrid products={productsPage.items} />
          </div>

          {productsPage.meta.totalPages > 1 && (
            <div className="mt-12">
              <Suspense>
                <CatalogPagination meta={productsPage.meta} searchParams={sp} />
              </Suspense>
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}

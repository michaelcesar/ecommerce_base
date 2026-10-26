import { Suspense } from 'react';

import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/atoms/Reveal';
import { CatalogTopBar } from '@/components/molecules/CatalogTopBar';
import { CatalogSidebar } from '@/components/organisms/CatalogSidebar';
import { ProductGrid } from '@/components/organisms/ProductGrid';
import { fetchCategories } from '@/services/categories.service';
import { fetchCollections } from '@/services/collections.service';
import {
  fetchProducts,
  type ProductFilters,
} from '@/services/products.service';

import { CatalogPagination } from './_components/CatalogPagination';

interface Props {
  searchParams: Promise<Record<string, string | undefined>>;
}

export const metadata = {
  title: 'Todos os produtos',
  description: 'Explore o catálogo completo de produtos.',
};

export default async function CatalogPage({ searchParams }: Props) {
  const params = await searchParams;

  const filters: ProductFilters = {
    page: Number(params.page ?? 1),
    limit: 16,
    category: params.category,
    collection: params.collection,
    search: params.search,
    sort: params.sort as ProductFilters['sort'],
    sizes: params.sizes,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
  };

  const [categories, collections, productsPage] = await Promise.all([
    fetchCategories(30),
    fetchCollections(30),
    fetchProducts(filters),
  ]);

  const activeCategory = categories.find((c) => c.slug === params.category);
  const activeCollection = collections.find(
    (c) => c.slug === params.collection,
  );

  return (
    <Container as="main" className="py-12 sm:py-16">
      <Reveal className="mb-10" y={16}>
        <p className="app-eyebrow mb-2">Catálogo</p>
        <h1 className="text-3xl sm:text-4xl">
          {activeCategory?.name ??
            activeCollection?.name ??
            'Todos os produtos'}
        </h1>
        {params.search && (
          <p className="mt-2 text-sm text-muted-foreground">
            Resultados para:{' '}
            <span className="font-medium text-foreground">{params.search}</span>
          </p>
        )}
      </Reveal>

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
                <CatalogPagination
                  meta={productsPage.meta}
                  searchParams={params}
                />
              </Suspense>
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}

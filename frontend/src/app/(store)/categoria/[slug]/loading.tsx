import { Container } from '@/components/atoms/Container';
import { Skeleton } from '@/components/ui/skeleton';
import { CatalogTopBarSkeleton } from '@/components/molecules/CatalogTopBar';
import { CatalogSidebarSkeleton } from '@/components/organisms/CatalogSidebar';
import { ProductGridSkeleton } from '@/components/organisms/ProductGrid';

/**
 * Estado de carregamento da página de categoria (`/categoria/[slug]`).
 *
 * Espelha o cabeçalho (eyebrow + título + descrição) e o layout de filtros +
 * grade da rota real, reaproveitando os skeletons co-locados.
 */
export default function CategoryLoading() {
  return (
    <Container as="main" className="py-10">
      <div className="mb-8">
        <Skeleton className="h-2.5 w-20" />
        <Skeleton className="mt-2 h-9 w-56" />
        <Skeleton className="mt-3 h-4 w-full max-w-xl" />
      </div>

      <div className="flex gap-10">
        <aside className="hidden w-52 shrink-0 lg:block">
          <CatalogSidebarSkeleton />
        </aside>

        <div className="min-w-0 flex-1">
          <CatalogTopBarSkeleton />
          <div className="mt-7">
            <ProductGridSkeleton count={12} />
          </div>
        </div>
      </div>
    </Container>
  );
}

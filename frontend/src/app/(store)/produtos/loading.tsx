import { Container } from '@/components/atoms/Container';
import { Skeleton } from '@/components/ui/skeleton';
import { CatalogTopBarSkeleton } from '@/components/molecules/CatalogTopBar';
import { CatalogSidebarSkeleton } from '@/components/organisms/CatalogSidebar';
import { ProductGridSkeleton } from '@/components/organisms/ProductGrid';

/**
 * Estado de carregamento do catálogo (`/produtos`).
 *
 * Replica o cabeçalho da página e o layout de duas colunas (filtros + conteúdo)
 * usando os skeletons co-locados da barra superior, da sidebar e da grade, na
 * mesma proporção e espaçamentos da rota real.
 */
export default function CatalogLoading() {
  return (
    <Container as="main" className="py-12 sm:py-16">
      <div className="mb-10">
        <Skeleton className="h-2.5 w-20" />
        <Skeleton className="mt-2 h-9 w-64" />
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

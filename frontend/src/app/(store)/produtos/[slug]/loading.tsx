import { Container } from '@/components/atoms/Container';
import { BreadcrumbSkeleton } from '@/components/molecules/Breadcrumb';
import { SectionHeaderSkeleton } from '@/components/molecules/SectionHeader';
import { ProductGallerySkeleton } from '@/components/organisms/ProductGallery';
import { ProductGridSkeleton } from '@/components/organisms/ProductGrid';
import { ProductSpecsSkeleton } from '@/components/organisms/ProductSpecs';
import { PurchasePanelSkeleton } from '@/components/organisms/PurchasePanel';

/**
 * Estado de carregamento da ficha de produto (`/produtos/[slug]`).
 *
 * Reproduz fielmente a página: trilha, duas colunas (galeria + painel de
 * compra), informações técnicas e a grade de relacionados, com os mesmos
 * espaçamentos e grids da rota real.
 */
export default function ProductLoading() {
  return (
    <Container className="py-10 sm:py-16">
      <BreadcrumbSkeleton />

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallerySkeleton />
        <PurchasePanelSkeleton />
      </div>

      <div className="mt-16 max-w-3xl">
        <ProductSpecsSkeleton />
      </div>

      <section className="mt-24">
        <SectionHeaderSkeleton />
        <div className="mt-10">
          <ProductGridSkeleton count={4} />
        </div>
      </section>
    </Container>
  );
}

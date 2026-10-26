import { Container } from '@/components/atoms/Container';
import { Skeleton } from '@/components/ui/skeleton';
import { CategoryShowcaseSkeleton } from '@/components/organisms/CategoryShowcase';
import { HeroSkeleton } from '@/components/organisms/Hero';
import { ProductGridSkeleton } from '@/components/organisms/ProductGrid';
import { SectionHeaderSkeleton } from '@/components/molecules/SectionHeader';

/**
 * Estado de carregamento da vitrine (home).
 *
 * Exibido automaticamente pelo App Router durante a resolução dos Server
 * Components da loja. Reproduz fielmente o ritmo da home redesenhada — hero
 * dividido, faixa de valores, vitrine de categorias, destaques e newsletter —
 * reaproveitando os skeletons co-locados de cada seção para eliminar
 * deslocamento de layout (CLS).
 */
export default function StoreLoading() {
  return (
    <>
      <HeroSkeleton />

      <div className="border-y border-border py-5">
        <div className="flex items-center justify-center gap-10">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-3 w-24" />
          ))}
        </div>
      </div>

      <Container className="py-20 sm:py-28">
        <SectionHeaderSkeleton withAction />
        <div className="mt-12">
          <CategoryShowcaseSkeleton />
        </div>
      </Container>

      <Container className="pb-20 sm:pb-28">
        <SectionHeaderSkeleton align="center" />
        <div className="mt-10 flex flex-wrap justify-center gap-2.5">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-24 rounded-full" />
          ))}
        </div>
        <div className="mt-14">
          <ProductGridSkeleton count={8} />
        </div>
      </Container>

      <Container className="pb-20 sm:pb-28">
        <div className="grid grid-cols-1 border border-border bg-paper lg:grid-cols-2">
          <Skeleton className="min-h-[52vw] rounded-none sm:min-h-[420px]" />
          <div className="flex flex-col justify-center px-6 py-14 sm:px-12 lg:px-16">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="mt-4 h-9 w-3/4" />
            <div className="mt-5 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
            <Skeleton className="mt-9 h-12 w-52" />
          </div>
        </div>
      </Container>

      <div className="border-t border-border">
        <Container className="py-20 sm:py-28">
          <div className="mx-auto flex max-w-xl flex-col items-center">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-4 h-9 w-56" />
            <Skeleton className="mt-4 h-4 w-80 max-w-full" />
            <Skeleton className="mt-10 h-9 w-full max-w-md" />
          </div>
        </Container>
      </div>
    </>
  );
}

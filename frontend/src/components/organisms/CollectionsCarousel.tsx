'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';

import { EmptyState } from '@/components/molecules/EmptyState';
import { ProductCard } from '@/components/molecules/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { Collection, Product } from '@/types/catalog';

/** Distância mínima (px) para diferenciar drag real de clique. */
const DRAG_THRESHOLD = 6;
/** Tamanhos do grupo exibido em cada "página" do carrossel por breakpoint. */
const GROUP_SIZE_MOBILE = 2;
const GROUP_SIZE_DESKTOP = 3;
/** Breakpoint (px) — alinhado ao `sm` do Tailwind (640px). */
const DESKTOP_QUERY = '(min-width: 640px)';

/** Uma coleção e seus produtos pré-carregados. */
export interface CollectionSlide {
  collection: Collection;
  products: Product[];
}

/**
 * Quebra a lista em grupos consecutivos do tamanho informado.
 *
 * @param items - Lista a ser dividida.
 * @param size  - Tamanho do grupo.
 */
function chunk<T>(items: T[], size: number): T[][] {
  if (size <= 0) return [items];
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

/**
 * Carrossel editorial de coleções para a vitrine.
 *
 * Pílulas no topo selecionam a coleção ativa. Logo abaixo, um carrossel
 * horizontal exibe os produtos dessa coleção em grupos de **4 itens dispostos
 * em 2 colunas × 2 linhas** por slide. A navegação imita a
 * {@link CategoryShowcase}: arraste com mouse, swipe nativo no mobile, snap
 * mandatório e setas minimalistas embaixo (desabilitadas nas extremidades).
 *
 * @param props.slides - Coleções e seus produtos pré-carregados pelo servidor.
 */
export function CollectionsCarousel({ slides }: { slides: CollectionSlide[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const dragStart = useRef<{ x: number; scrollLeft: number } | null>(null);
  const draggedDistance = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [activeCollection, setActiveCollection] = useState(0);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia(DESKTOP_QUERY);
    setIsDesktop(mq.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setIsDesktop(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const groupSize = isDesktop ? GROUP_SIZE_DESKTOP : GROUP_SIZE_MOBILE;
  const current = slides[activeCollection];
  const groups = useMemo(
    () => (current ? chunk(current.products, groupSize) : []),
    [current, groupSize],
  );

  const update = useCallback(() => {
    const node = trackRef.current;
    if (!node) return;
    const { scrollLeft, scrollWidth, clientWidth } = node;
    setCanPrev(scrollLeft > 4);
    setCanNext(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const node = trackRef.current;
    if (!node) return;
    node.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      node.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update, groups.length]);

  useEffect(() => {
    const node = trackRef.current;
    if (!node) return;
    node.scrollTo({ left: 0, behavior: 'auto' });
    update();
  }, [activeCollection, update]);

  const scrollByStep = (direction: 1 | -1) => {
    const node = trackRef.current;
    if (!node) return;
    node.scrollBy({ left: node.clientWidth * direction, behavior: 'smooth' });
  };

  const onMouseDown = (event: ReactMouseEvent<HTMLUListElement>) => {
    const node = trackRef.current;
    if (!node) return;
    dragStart.current = { x: event.clientX, scrollLeft: node.scrollLeft };
    draggedDistance.current = 0;
    setIsDragging(true);
  };

  const onMouseMove = (event: ReactMouseEvent<HTMLUListElement>) => {
    if (!dragStart.current || !trackRef.current) return;
    const delta = event.clientX - dragStart.current.x;
    draggedDistance.current = Math.max(
      draggedDistance.current,
      Math.abs(delta),
    );
    trackRef.current.scrollLeft = dragStart.current.scrollLeft - delta;
  };

  const endDrag = () => {
    if (!dragStart.current) return;
    dragStart.current = null;
    setIsDragging(false);
  };

  /**
   * Cancela o `click` que se segue a um drag real para evitar navegação acidental
   * para o link do `ProductCard` sob o cursor.
   */
  const onClickCapture = (event: ReactMouseEvent<HTMLUListElement>) => {
    if (draggedDistance.current > DRAG_THRESHOLD) {
      event.preventDefault();
      event.stopPropagation();
      draggedDistance.current = 0;
    }
  };

  if (slides.length === 0 || !current) return null;

  return (
    <div>
      <nav aria-label="Selecionar coleção" className="mb-10">
        <ul className="flex flex-wrap justify-center gap-2.5">
          {slides.map(({ collection }, index) => {
            const active = index === activeCollection;
            return (
              <li key={collection.id}>
                <button
                  type="button"
                  onClick={() => setActiveCollection(index)}
                  aria-pressed={active}
                  className={cn(
                    'inline-block rounded-full border px-5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-[background-color,color,border-color] duration-300 ease-[var(--ease-premium)]',
                    active
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground',
                  )}
                >
                  {collection.name}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mb-6 flex items-end justify-end">
        <Link
          href={`/produtos?collection=${current.collection.slug}`}
          className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground hover:opacity-70"
        >
          Ver tudo
        </Link>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          title="Nenhum produto nesta coleção"
          description="Assim que peças forem vinculadas, elas aparecerão aqui."
        />
      ) : (
        <>
          <ul
            ref={trackRef}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={endDrag}
            onMouseLeave={endDrag}
            onClickCapture={onClickCapture}
            className={cn(
              'flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain scroll-smooth pb-2 select-none',
              '[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] [touch-action:pan-x]',
              isDragging ? 'cursor-grabbing' : 'cursor-grab',
            )}
          >
            {groups.map((group, groupIndex) => (
              <li
                key={`${current.collection.id}-${groupIndex}`}
                className="w-full shrink-0 snap-start"
              >
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
                  {group.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={index}
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>

          {groups.length > 1 ? (
            <div className="mt-6 flex items-center justify-center gap-8">
              <button
                type="button"
                aria-label="Produtos anteriores"
                onClick={() => scrollByStep(-1)}
                disabled={!canPrev}
                className={cn(
                  'p-2 text-foreground transition-opacity hover:opacity-60 disabled:cursor-default',
                  canPrev ? 'opacity-100' : 'opacity-25',
                )}
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Próximos produtos"
                onClick={() => scrollByStep(1)}
                disabled={!canNext}
                className={cn(
                  'p-2 text-foreground transition-opacity hover:opacity-60 disabled:cursor-default',
                  canNext ? 'opacity-100' : 'opacity-25',
                )}
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

/**
 * Skeleton fiel ao {@link CollectionsCarousel}: pílulas + link "Ver tudo" +
 * grade 2×2 de ProductCards-fantasma, espelhando o layout do slide ativo.
 */
export function CollectionsCarouselSkeleton() {
  return (
    <div>
      <div className="mb-10 flex flex-wrap justify-center gap-2.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-24 rounded-full" />
        ))}
      </div>
      <div className="mb-6 flex justify-end">
        <Skeleton className="h-4 w-16" />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="aspect-[3/4] w-full rounded-none" />
        ))}
      </div>
    </div>
  );
}

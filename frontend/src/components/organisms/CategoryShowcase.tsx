'use client';

import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';

import { Reveal } from '@/components/atoms/Reveal';
import { Skeleton } from '@/components/ui/skeleton';
import { useTemplate } from '@/contexts/template-context';
import { cn } from '@/lib/utils';
import type { Category } from '@/types/catalog';

/** Distância mínima (px) para considerar que houve drag — abaixo disso, é clique. */
const DRAG_THRESHOLD = 6;

/**
 * Deriva uma imagem editorial determinística para a categoria a partir do slug.
 *
 * Mantém a vitrine consistente entre renders enquanto o catálogo não fornece
 * imagem própria de categoria, usando o mesmo provedor de placeholders adotado
 * no restante do projeto.
 *
 * @param slug - Slug da categoria.
 * @returns URL da imagem (retrato 832×1479).
 */
function categoryImage(slug: string): string {
  return `https://picsum.photos/seed/app-cat-${slug}/832/1479`;
}

/**
 * Vitrine de categorias em formato de carrossel editorial.
 *
 * Mostra **todas** as categorias como tiles verticais deslizáveis horizontalmente.
 * Suporta três formas de navegar:
 *
 * - **Arraste com o mouse** (desktop) — `mousedown` no track inicia o drag e
 *   `mousemove` ajusta `scrollLeft`. Se houve movimento acima de
 *   {@link DRAG_THRESHOLD}, o `click` subsequente é cancelado para não
 *   navegar pro link sob o cursor.
 * - **Touch/swipe** (mobile) — comportamento nativo do `overflow-x-auto`.
 * - **Setas minimalistas embaixo** — `chevron` simples (sem moldura) que
 *   chamam `scrollBy({ behavior: 'smooth' })` em ~85% da viewport. Somem
 *   nas extremidades.
 *
 * O `scroll-snap` encaixa cada tile sempre que o usuário solta a navegação.
 *
 * @param props.categories - Categorias disponíveis (renderiza todas).
 */
export function CategoryShowcase({ categories }: { categories: Category[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const dragStart = useRef<{ x: number; scrollLeft: number } | null>(null);
  const draggedDistance = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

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
  }, [update, categories.length]);

  const scrollByStep = (direction: 1 | -1) => {
    const node = trackRef.current;
    if (!node) return;
    const step = node.clientWidth * 0.85 * direction;
    node.scrollBy({ left: step, behavior: 'smooth' });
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
   * Bloqueia o `click` que se segue a um drag real — sem isso, soltar o
   * mouse em cima de um tile dispararia a navegação do `<Link>`.
   */
  const onClickCapture = (event: ReactMouseEvent<HTMLUListElement>) => {
    if (draggedDistance.current > DRAG_THRESHOLD) {
      event.preventDefault();
      event.stopPropagation();
      draggedDistance.current = 0;
    }
  };

  const { layout } = useTemplate();

  if (categories.length === 0) return null;

  if (layout.categoryShowcase === 'grid') {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {categories.map((category, index) => (
          <Reveal key={category.id} delay={Math.min(index, 5) * 0.06} y={20}>
            <Link
              href={`/produtos?category=${category.slug}`}
              className="group relative block aspect-[4/5] overflow-hidden rounded-[var(--radius)] bg-muted"
            >
              <Image
                src={category.bannerUrl || categoryImage(category.slug)}
                alt={category.name}
                fill
                sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 50vw"
                className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-105"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent transition-opacity duration-500 group-hover:from-black/75"
              />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
                <span className="text-sm font-medium tracking-[0.06em]">
                  {category.name}
                </span>
                <ArrowUpRight className="size-4 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    );
  }

  return (
    <div>
      <ul
        ref={trackRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={endDrag}
        onMouseLeave={endDrag}
        onClickCapture={onClickCapture}
        className={cn(
          'flex snap-x snap-proximity gap-3 overflow-x-auto overscroll-x-contain scroll-smooth pb-2 sm:gap-4 select-none',
          '[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] [touch-action:pan-x]',
          isDragging ? 'cursor-grabbing' : 'cursor-grab',
        )}
      >
        {categories.map((category, index) => (
          <li
            key={category.id}
            className="w-[68%] shrink-0 snap-start sm:w-[40%] md:w-[32%] lg:w-[24%] xl:w-[22%]"
          >
            <Reveal delay={Math.min(index, 5) * 0.06} y={28}>
              <Link
                href={`/produtos?category=${category.slug}`}
                draggable={false}
                className="group relative block aspect-[832/1479] overflow-hidden bg-muted"
              >
                <Image
                  src={category.bannerUrl || categoryImage(category.slug)}
                  alt={category.name}
                  fill
                  draggable={false}
                  sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, (min-width: 640px) 40vw, 68vw"
                  className="pointer-events-none object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-105"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent transition-opacity duration-500 group-hover:from-black/70"
                />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-5 text-background">
                  <span className="text-sm font-semibold uppercase tracking-[0.14em]">
                    {category.name}
                  </span>
                  <ArrowUpRight className="size-5 shrink-0 transition-transform duration-300 ease-[var(--ease-premium)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-center gap-8">
        <button
          type="button"
          aria-label="Categoria anterior"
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
          aria-label="Próxima categoria"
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
    </div>
  );
}

/**
 * Skeleton fiel da {@link CategoryShowcase}.
 *
 * Espelha o layout em faixa horizontal (mesmas larguras responsivas dos
 * tiles reais) com a proporção `aspect-[832/1479]`, sem barra de scroll
 * visível, para evitar deslocamento de layout (CLS) quando os tiles
 * carregam.
 *
 * @param props.count - Quantidade de tiles-fantasma (padrão: 6).
 */
export function CategoryShowcaseSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex gap-3 overflow-hidden pb-2 sm:gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton
          key={index}
          className="aspect-[832/1479] w-[68%] shrink-0 rounded-none sm:w-[40%] md:w-[32%] lg:w-[24%] xl:w-[22%]"
        />
      ))}
    </div>
  );
}

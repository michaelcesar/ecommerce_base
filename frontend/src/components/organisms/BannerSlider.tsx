'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { Banner } from '@/types/admin';

const AUTOPLAY_MS = 6500;
/** Distância (px) que separa drag real de clique. */
const DRAG_THRESHOLD = 6;
/** Distância (px) acima da qual o drag dispara a troca de slide. */
const SWIPE_DISTANCE = 60;

/**
 * Altura dos banners por breakpoint, refletida nas resoluções recomendadas:
 *
 * - **Mobile** (`< 768px`): proporção `3/5` (600 × 1000 px) — altura
 *   automática, sem corte vertical.
 * - **Tablet** (`768–1023px`): **500 px** · arte 2048 × 1000 (2x).
 * - **Desktop** (`≥ 1024px`): **600 px** · arte 3840 × 1200 (2x).
 *
 * Mantemos as classes Tailwind centralizadas aqui para que `BannerSlider`,
 * `BannerSliderPlaceholder` e o respectivo Skeleton fiquem em paridade.
 */
const SLIDER_HEIGHT = 'aspect-[3/5] md:h-[500px] lg:h-[600px]';

/** Variantes do framer-motion para o slide horizontal entre banners. */
const SLIDE_VARIANTS = {
  enter: (direction: 1 | -1) => ({ x: `${direction * 100}%` }),
  center: { x: '0%' },
  exit: (direction: 1 | -1) => ({ x: `${direction * -100}%` }),
};

/**
 * Carrossel de banners para o topo da home.
 *
 * Cada slide ocupa exatamente as alturas definidas em {@link SLIDER_HEIGHT}.
 * O elemento `<picture>` escolhe a variante de imagem (mobile/tablet/desktop)
 * antes do download, evitando recortes. Os slides crossfadeiam via Framer
 * Motion e rotacionam a cada {@link AUTOPLAY_MS}ms; com
 * `prefers-reduced-motion` a animação some sem quebrar o autoplay. Quando há um
 * único banner ou nenhum, esconde a navegação e o autoplay para.
 *
 * @param props.banners - Banners ordenados (já filtrados como ativos).
 */
export function BannerSlider({ banners }: { banners: Banner[] }) {
  const reduceMotion = useReducedMotion();
  const [[index, direction], setState] = useState<[number, 1 | -1]>([0, 1]);
  const [isDragging, setIsDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const draggedDistance = useRef(0);
  const total = banners.length;

  const goTo = useCallback(
    (next: number) => {
      setState(([prev]) => {
        const normalized = ((next % total) + total) % total;
        const dir: 1 | -1 =
          normalized === prev ? 1 : normalized > prev ? 1 : -1;
        /**
         * Quando avança do último para o primeiro (e vice-versa), preserve o
         * sentido editorial do swipe — não inverta porque a posição "deu volta".
         */
        const wrappedForward = prev === total - 1 && normalized === 0;
        const wrappedBackward = prev === 0 && normalized === total - 1;
        return [normalized, wrappedForward ? 1 : wrappedBackward ? -1 : dir];
      });
    },
    [total],
  );

  useEffect(() => {
    if (total <= 1 || paused) return;
    const id = window.setInterval(
      () => setState(([i]) => [(i + 1) % total, 1]),
      AUTOPLAY_MS,
    );
    return () => window.clearInterval(id);
  }, [total, paused]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (total <= 1 || (event.pointerType === 'mouse' && event.button !== 0)) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = { x: event.clientX, y: event.clientY };
    draggedDistance.current = 0;
    setIsDragging(true);
    setPaused(true);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    const dx = event.clientX - dragStart.current.x;
    draggedDistance.current = Math.max(draggedDistance.current, Math.abs(dx));
    if (Math.abs(dx) > DRAG_THRESHOLD) {
      event.preventDefault();
    }
  };

  const finishDrag = (clientX: number | null) => {
    if (!dragStart.current) return;
    const dx = clientX !== null ? clientX - dragStart.current.x : 0;
    dragStart.current = null;
    setIsDragging(false);
    if (Math.abs(dx) >= SWIPE_DISTANCE) {
      goTo(index + (dx < 0 ? 1 : -1));
    }
    window.setTimeout(() => setPaused(false), 800);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    finishDrag(event.clientX);
  };

  const onPointerCancel = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    finishDrag(null);
  };

  /**
   * Cancela o clique que se segue a um arraste real para não navegar pelo
   * link do banner quando o usuário só estava deslizando.
   */
  const onClickCapture = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (draggedDistance.current > DRAG_THRESHOLD) {
      event.preventDefault();
      event.stopPropagation();
      draggedDistance.current = 0;
    }
  };

  if (total === 0) return null;

  const current = banners[index];
  const inner = (
    <picture>
      {current.mobileImageUrl ? (
        <source media="(max-width: 767px)" srcSet={current.mobileImageUrl} />
      ) : null}
      {current.tabletImageUrl ? (
        <source media="(max-width: 1023px)" srcSet={current.tabletImageUrl} />
      ) : null}
      <Image
        src={current.imageUrl}
        alt={current.title ?? 'Banner'}
        fill
        priority
        sizes="100vw"
        draggable={false}
        className="pointer-events-none object-cover"
      />
    </picture>
  );

  return (
    <section
      aria-label="Destaques"
      aria-roledescription="carousel"
      className="relative isolate overflow-hidden bg-muted"
    >
      <div
        className={cn(
          'relative w-full select-none touch-pan-y',
          total > 1 && (isDragging ? 'cursor-grabbing' : 'cursor-grab'),
          SLIDER_HEIGHT,
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClickCapture={onClickCapture}
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            variants={SLIDE_VARIANTS}
            initial={reduceMotion ? 'center' : 'enter'}
            animate="center"
            exit="exit"
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            {current.linkUrl ? (
              <Link
                href={current.linkUrl}
                draggable={false}
                className="block size-full"
              >
                {inner}
              </Link>
            ) : (
              <div className="size-full">{inner}</div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {total > 1 && (
        <div className="absolute inset-x-0 bottom-5 z-10 flex justify-center gap-2">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              aria-label={`Ir para o slide ${i + 1}`}
              aria-current={i === index}
              onClick={() => goTo(i)}
              className={cn(
                'h-1.5 w-8 rounded-full transition-colors',
                i === index
                  ? 'bg-background'
                  : 'bg-background/40 hover:bg-background/70',
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Placeholder do topo da home quando não há banners cadastrados.
 *
 * Preserva exatamente as alturas do {@link BannerSlider} (sem CLS) e exibe a
 * marca em escala grande mais uma headline contextual — uma cortina editorial
 * neutra que comunica o posicionamento sem precisar de mídia.
 *
 * @param props.headline - Frase exibida abaixo da assinatura "E-commerce".
 */
export function BannerSliderPlaceholder({
  headline = 'Estilo, presença e elegância em cada detalhe.',
}: {
  headline?: string;
}) {
  return (
    <section
      aria-label="Marca"
      className={cn(
        'relative isolate flex flex-col items-center justify-center overflow-hidden bg-muted px-6 text-center',
        SLIDER_HEIGHT,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[28vw] font-bold uppercase tracking-[0.06em] text-foreground/5 lg:text-[14vw]"
      >
        EC
      </span>
      <div className="relative z-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-muted-foreground sm:text-sm">
          E-commerce
        </p>
        <h1 className="mt-4 text-3xl font-semibold leading-[1.1] tracking-[var(--app-tracking-tight)] sm:text-4xl lg:text-5xl">
          {headline}
        </h1>
      </div>
    </section>
  );
}

/**
 * Skeleton fiel do {@link BannerSlider}: respeita as mesmas alturas por
 * breakpoint para não causar deslocamento de layout.
 */
export function BannerSliderSkeleton() {
  return <Skeleton className={cn('w-full rounded-none', SLIDER_HEIGHT)} />;
}

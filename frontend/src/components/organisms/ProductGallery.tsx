'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X, ZoomIn } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { ProductImage } from '@/types/catalog';

/**
 * Galeria de imagens da ficha de produto.
 *
 * Comportamento:
 * - Hover na imagem principal → zoom CSS seguindo o cursor (desktop).
 * - Clique na imagem principal → abre modal de tela cheia com a imagem ampliada
 *   e animada via Framer Motion.
 * - Miniaturas laterais permitem trocar a imagem ativa.
 *
 * @param props.images     - Imagens ordenadas do produto.
 * @param props.productName - Nome para texto alternativo.
 */
export function ProductGallery({
  images,
  productName,
}: {
  images: ProductImage[];
  productName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [origin, setOrigin] = useState('50% 50%');
  const [zoomed, setZoomed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const active = images[activeIndex];

  const handleMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  if (!active) {
    return <div className="aspect-[3/4] w-full bg-muted" />;
  }

  return (
    <>
      <div className="flex flex-col gap-4 overflow-hidden sm:flex-row-reverse">
        <div
          role="button"
          tabIndex={0}
          aria-label="Ampliar imagem"
          className="group relative aspect-[3/4] w-full cursor-zoom-in overflow-hidden bg-muted"
          onMouseEnter={() => setZoomed(true)}
          onMouseLeave={() => setZoomed(false)}
          onMouseMove={handleMove}
          onClick={() => setLightboxOpen(true)}
          onKeyDown={(e) => e.key === 'Enter' && setLightboxOpen(true)}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              <Image
                src={active.url}
                alt={active.alt ?? productName}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                style={{ transformOrigin: origin }}
                className={cn(
                  'object-cover transition-transform duration-[var(--app-duration-slow)] ease-[var(--ease-premium)]',
                  zoomed ? 'scale-150' : 'scale-100',
                )}
              />
            </motion.div>
          </AnimatePresence>

          <div className="absolute bottom-3 right-3 rounded-full bg-black/40 p-1.5 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
            <ZoomIn className="size-4 text-white" />
          </div>
        </div>

        {images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1 sm:flex-col sm:overflow-visible sm:pb-0">
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                aria-label={`Ver imagem ${index + 1}`}
                aria-current={index === activeIndex}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  'relative size-16 shrink-0 overflow-hidden border transition-colors duration-300 sm:size-20',
                  index === activeIndex
                    ? 'border-foreground'
                    : 'border-border hover:border-foreground/50',
                )}
              >
                <Image
                  src={image.url}
                  alt={image.alt ?? `${productName} — miniatura ${index + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-md"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => setLightboxOpen(false)}
              className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
            >
              <X className="size-5" />
            </button>

            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-[90vh] w-[90vw] max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={active.url}
                alt={active.alt ?? productName}
                fill
                sizes="90vw"
                className="object-contain"
                priority
              />
            </motion.div>

            {images.length > 1 && (
              <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Imagem ${i + 1}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex(i);
                    }}
                    className={cn(
                      'size-2 rounded-full transition-all',
                      i === activeIndex
                        ? 'bg-white scale-125'
                        : 'bg-white/40 hover:bg-white/70',
                    )}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/**
 * Skeleton fiel da {@link ProductGallery}.
 *
 * Reproduz a composição (imagem principal `aspect-[3/4]` + faixa de miniaturas
 * `size-16`/`sm:size-20`), incluindo o `sm:flex-row-reverse`, para que a galeria
 * carregada ocupe exatamente o mesmo espaço.
 */
export function ProductGallerySkeleton() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row-reverse">
      <Skeleton className="aspect-[3/4] w-full rounded-none" />
      <div className="flex gap-3 sm:flex-col">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton
            key={index}
            className="size-16 shrink-0 rounded-none sm:size-20"
          />
        ))}
      </div>
    </div>
  );
}

'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';

import { Skeleton } from '@/components/ui/skeleton';
import { WishlistButton } from '@/components/atoms/WishlistButton';
import { useTemplate } from '@/contexts/template-context';
import { cn, discountPercent, formatCurrency } from '@/lib/utils';
import type { Product } from '@/types/catalog';

const SIZES =
  '(min-width: 1280px) 25vw, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw';

interface CardProps {
  product: Product;
  priority?: boolean;
  index?: number;
}

/**
 * Card variant `portrait` — Essencial.
 *
 * Aspecto 3/4, troca para a segunda imagem no hover, barra "Ver produto"
 * deslizante na parte inferior. Estética editorial minimalista.
 */
function CardPortrait({ product, priority = false, index = 0 }: CardProps) {
  const reduceMotion = useReducedMotion();
  const cover =
    product.images.find((img) => img.isPrimary) ?? product.images[0];
  const secondary = product.images.find((img) => img.id !== cover?.id);
  const hasDiscount =
    !!product.compareAtPrice &&
    Number(product.compareAtPrice) > Number(product.price);
  const discount = hasDiscount
    ? discountPercent(product.price, product.compareAtPrice!)
    : 0;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{
        duration: 0.5,
        delay: Math.min(index, 7) * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <Link href={`/produtos/${product.slug}`} className="group block">
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          {cover && (
            <Image
              src={cover.url}
              alt={cover.alt ?? product.name}
              fill
              priority={priority}
              sizes={SIZES}
              className={cn(
                'object-cover transition-[transform,opacity] duration-700 ease-[var(--ease-out-soft)]',
                secondary ? 'group-hover:opacity-0' : 'group-hover:scale-105',
              )}
            />
          )}
          {secondary && (
            <Image
              src={secondary.url}
              alt={secondary.alt ?? product.name}
              fill
              sizes={SIZES}
              className="object-cover opacity-0 transition-[transform,opacity] duration-700 ease-[var(--ease-out-soft)] group-hover:scale-105 group-hover:opacity-100"
            />
          )}
          {discount > 0 && (
            <span className="absolute left-3 top-3 bg-foreground px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-background">
              -{discount}%
            </span>
          )}
          <WishlistButton
            productId={product.id}
            className="absolute right-2 top-2 z-10"
          />
          <span className="absolute inset-x-0 bottom-0 translate-y-full bg-background/95 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.16em] backdrop-blur-sm transition-transform duration-300 ease-[var(--ease-premium)] group-hover:translate-y-0">
            Ver produto
          </span>
        </div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {product.category.name}
            </p>
            <h3 className="mt-1 truncate text-sm font-medium transition-opacity duration-300 group-hover:opacity-60">
              {product.name}
            </h3>
            {product.colors && product.colors.length > 0 && (
              <div className="mt-2 flex gap-1">
                {product.colors.slice(0, 4).map((color) => (
                  <span
                    key={color.id}
                    title={color.name}
                    className={cn(
                      'size-3 rounded-full border border-border',
                      !color.hexCode && 'bg-muted-foreground',
                    )}
                    style={
                      color.hexCode ? { background: color.hexCode } : undefined
                    }
                  />
                ))}
                {product.colors.length > 4 && (
                  <span className="text-[10px] text-muted-foreground">
                    +{product.colors.length - 4}
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="shrink-0 text-right">
            <p className="text-sm font-medium tabular-nums">
              {formatCurrency(Number(product.price))}
            </p>
            {hasDiscount && (
              <p className="text-xs text-muted-foreground line-through tabular-nums">
                {formatCurrency(Number(product.compareAtPrice))}
              </p>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/**
 * Card variant `overlay` — Contraste.
 *
 * Aspecto 2/3. No hover, um overlay escuro sobe da parte inferior revelando
 * nome, categoria e preço em branco. Imagem ocupa o card inteiro.
 * Estética de alto contraste.
 */
function CardOverlay({ product, priority = false, index = 0 }: CardProps) {
  const reduceMotion = useReducedMotion();
  const cover =
    product.images.find((img) => img.isPrimary) ?? product.images[0];
  const hasDiscount =
    !!product.compareAtPrice &&
    Number(product.compareAtPrice) > Number(product.price);
  const discount = hasDiscount
    ? discountPercent(product.price, product.compareAtPrice!)
    : 0;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{
        duration: 0.45,
        delay: Math.min(index, 7) * 0.05,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <Link href={`/produtos/${product.slug}`} className="group block">
        <div className="relative aspect-[2/3] overflow-hidden bg-muted">
          {cover && (
            <Image
              src={cover.url}
              alt={cover.alt ?? product.name}
              fill
              priority={priority}
              sizes={SIZES}
              className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-105"
            />
          )}
          {discount > 0 && (
            <span className="absolute left-3 top-3 bg-white px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-black">
              -{discount}%
            </span>
          )}
          <WishlistButton
            productId={product.id}
            className="absolute right-2 top-2 z-10"
          />

          <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/0 via-black/0 to-black/0 transition-all duration-500 group-hover:from-black/80 group-hover:via-black/40 group-hover:to-transparent">
            <div className="w-full translate-y-4 p-5 opacity-0 transition-all duration-400 ease-out group-hover:translate-y-0 group-hover:opacity-100">
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/60">
                {product.category.name}
              </p>
              <h3 className="mt-1 text-sm font-bold uppercase text-white">
                {product.name}
              </h3>
              <p className="mt-2 text-sm font-semibold text-white tabular-nums">
                {formatCurrency(Number(product.price))}
              </p>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/**
 * Card variant `square` — Sand.
 *
 * Aspecto 1/1 (quadrado), cantos arredondados pelo token `--radius`, sombra
 * suave que intensifica no hover. Informações exibidas abaixo da imagem com
 * tipografia limpa — estética luxo editorial.
 */
function CardSquare({ product, priority = false, index = 0 }: CardProps) {
  const reduceMotion = useReducedMotion();
  const cover =
    product.images.find((img) => img.isPrimary) ?? product.images[0];
  const hasDiscount =
    !!product.compareAtPrice &&
    Number(product.compareAtPrice) > Number(product.price);
  const discount = hasDiscount
    ? discountPercent(product.price, product.compareAtPrice!)
    : 0;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{
        duration: 0.5,
        delay: Math.min(index, 7) * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <Link href={`/produtos/${product.slug}`} className="group block">
        <div className="relative aspect-square overflow-hidden rounded-[var(--radius)] bg-muted shadow-sm transition-shadow duration-500 group-hover:shadow-md">
          {cover && (
            <Image
              src={cover.url}
              alt={cover.alt ?? product.name}
              fill
              priority={priority}
              sizes={SIZES}
              className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-103"
            />
          )}
          {discount > 0 && (
            <span className="absolute left-3 top-3 rounded-[var(--radius)] bg-primary px-2 py-1 text-[10px] font-semibold tracking-[0.06em] text-primary-foreground">
              -{discount}%
            </span>
          )}
          <WishlistButton
            productId={product.id}
            className="absolute right-2 top-2 z-10"
          />
        </div>

        <div className="mt-3.5 px-0.5">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {product.category.name}
          </p>
          <h3 className="mt-1 truncate text-sm font-medium transition-colors group-hover:text-muted-foreground">
            {product.name}
          </h3>
          <div className="mt-1.5 flex items-center gap-2">
            <p className="text-sm font-medium tabular-nums">
              {formatCurrency(Number(product.price))}
            </p>
            {hasDiscount && (
              <p className="text-xs text-muted-foreground line-through tabular-nums">
                {formatCurrency(Number(product.compareAtPrice))}
              </p>
            )}
          </div>
          {product.colors && product.colors.length > 0 && (
            <div className="mt-2 flex gap-1.5">
              {product.colors.slice(0, 5).map((color) => (
                <span
                  key={color.id}
                  title={color.name}
                  className={cn(
                    'size-3 rounded-full border border-border',
                    !color.hexCode && 'bg-muted-foreground',
                  )}
                  style={
                    color.hexCode ? { background: color.hexCode } : undefined
                  }
                />
              ))}
              {product.colors.length > 5 && (
                <span className="text-[10px] text-muted-foreground">
                  +{product.colors.length - 5}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}

/**
 * Card de produto para grades da vitrine.
 *
 * Delega para a variante definida pelo template ativo (`portrait`, `overlay`
 * ou `square`). O template é lido do {@link TemplateContext}.
 *
 * @param props.product - Produto a apresentar.
 * @param props.priority - Prioriza o carregamento da imagem (above-the-fold).
 * @param props.index - Índice para delay de animação stagger.
 */
export function ProductCard({
  product,
  priority = false,
  index = 0,
}: CardProps) {
  const { layout } = useTemplate();

  if (layout.productCard === 'overlay')
    return <CardOverlay product={product} priority={priority} index={index} />;
  if (layout.productCard === 'square')
    return <CardSquare product={product} priority={priority} index={index} />;
  return <CardPortrait product={product} priority={priority} index={index} />;
}

/**
 * Skeleton fiel do {@link ProductCard}.
 *
 * Usa a estrutura do variant `portrait` (3/4) como baseline — a diferença de
 * aspectos entre templates é mínima comparada ao CLS que evita.
 */
export function ProductCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[3/4] w-full rounded-none" />
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <Skeleton className="h-2.5 w-16" />
          <Skeleton className="mt-1.5 h-4 w-3/4" />
          <div className="mt-2.5 flex gap-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="size-3 rounded-full" />
            ))}
          </div>
        </div>
        <Skeleton className="h-4 w-14 shrink-0" />
      </div>
    </div>
  );
}

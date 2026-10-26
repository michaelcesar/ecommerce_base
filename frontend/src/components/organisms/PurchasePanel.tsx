'use client';

import { motion } from 'framer-motion';
import { Bell, Check, ShoppingBag } from 'lucide-react';
import { useState } from 'react';

import { ShareButton } from '@/components/atoms/ShareButton';
import { ProductShippingCalculator } from '@/components/molecules/ProductShippingCalculator';
import { RichText } from '@/components/molecules/RichText';
import { StockAlertModal } from '@/components/organisms/StockAlertModal';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/cart-context';
import { cn, discountPercent, formatCurrency } from '@/lib/utils';
import type { Product } from '@/types/catalog';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

/**
 * Painel de compra da ficha de produto.
 *
 * Exibe nome, categoria, preço com badge de desconto, seleção de cor e de
 * tamanho (com disponibilidade por variante tamanho × cor) e o botão
 * "Adicionar à sacola". Ao escolher a cor, os tamanhos sem estoque naquela cor
 * ficam desabilitados. Anima cada seção com Framer Motion.
 */
export function PurchasePanel({ product }: { product: Product }) {
  const { addItem } = useCart();
  const hasColors = product.colors.length > 0;

  const [colorId, setColorId] = useState<string | null>(
    product.colors[0]?.id ?? null,
  );
  const [sizeId, setSizeId] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [stockAlertOpen, setStockAlertOpen] = useState(false);

  const hasDiscount =
    !!product.compareAtPrice &&
    Number(product.compareAtPrice) > Number(product.price);
  const discount = hasDiscount
    ? discountPercent(product.price, product.compareAtPrice!)
    : 0;

  const selectedColor = product.colors.find((c) => c.id === colorId) ?? null;
  const selectedSize = product.sizes.find((s) => s.id === sizeId) ?? null;

  /** Estoque da variante (tamanho × cor); sem cores, não há controle. */
  const sizeStock = (size: Product['sizes'][number]): number =>
    hasColors
      ? (size.variants.find((v) => v.colorId === colorId)?.quantity ?? 0)
      : 1;

  const isSizeAvailable = (size: Product['sizes'][number]): boolean =>
    hasColors ? Boolean(colorId) && sizeStock(size) > 0 : true;

  const canAdd = Boolean(selectedSize) && (!hasColors || Boolean(colorId));

  const handlePickColor = (id: string) => {
    setColorId(id);
    setConfirmed(false);
    /** Limpa o tamanho se ele não existir/estiver esgotado na nova cor. */
    if (selectedSize) {
      const stock =
        selectedSize.variants.find((v) => v.colorId === id)?.quantity ?? 0;
      if (stock <= 0) setSizeId(null);
    }
  };

  const handlePickSize = (id: string) => {
    setSizeId(id);
    setConfirmed(false);
  };

  const handleAdd = () => {
    if (!selectedSize) return;
    addItem({
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      sizeLabel: selectedSize.label,
      colorLabel: selectedColor?.name ?? null,
      price: Number(product.price),
      quantity: 1,
      imageUrl: product.images[0]?.url ?? null,
    });
    setConfirmed(true);
  };

  return (
    <div>
      <motion.p
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={0}
        className="app-eyebrow"
      >
        {product.category.name}
        {product.brand && (
          <span className="ml-2 font-normal normal-case text-muted-foreground">
            · {product.brand}
          </span>
        )}
      </motion.p>

      <motion.h1
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={1}
        className="mt-2 text-3xl sm:text-4xl"
      >
        {product.name}
      </motion.h1>

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={2}
        className="mt-4 flex items-center gap-3"
      >
        <span className="text-xl font-semibold tabular-nums">
          {formatCurrency(Number(product.price))}
        </span>
        {hasDiscount && (
          <>
            <span className="text-base text-muted-foreground line-through tabular-nums">
              {formatCurrency(Number(product.compareAtPrice))}
            </span>
            <Badge variant="destructive" className="text-xs font-semibold">
              -{discount}%
            </Badge>
          </>
        )}
      </motion.div>

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={3}
        className="mt-5 text-sm leading-relaxed text-muted-foreground"
      >
        <RichText html={product.description} />
      </motion.div>

      {hasColors && (
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={4}
          className="mt-6"
        >
          <p className="mb-2 text-sm font-medium">
            Cor{selectedColor ? `: ${selectedColor.name}` : ''}
          </p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((color) => {
              const active = color.id === colorId;
              return (
                <button
                  key={color.id}
                  type="button"
                  title={color.name}
                  aria-pressed={active}
                  onClick={() => handlePickColor(color.id)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors duration-[var(--app-duration-fast)]',
                    active
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border hover:border-foreground',
                  )}
                >
                  <span
                    className={cn(
                      'size-3 rounded-full border',
                      active ? 'border-background/40' : 'border-border/50',
                      !color.hexCode && 'bg-muted-foreground',
                    )}
                    style={
                      color.hexCode ? { background: color.hexCode } : undefined
                    }
                  />
                  {color.name}
                </button>
              );
            })}
          </div>
        </motion.div>
      )}

      {product.tags && product.tags.length > 0 && (
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={5}
          className="mt-4 flex flex-wrap gap-1.5"
        >
          {product.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </motion.div>
      )}

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={6}
        className="mt-8"
      >
        <p className="mb-3 text-sm font-medium">Tamanho</p>
        <div
          role="group"
          aria-label="Selecione o tamanho"
          className="flex flex-wrap gap-2"
        >
          {product.sizes.map((size) => {
            const available = isSizeAvailable(size);
            const active = size.id === sizeId;
            return (
              <button
                key={size.id}
                type="button"
                disabled={!available}
                aria-pressed={active}
                onClick={() => handlePickSize(size.id)}
                className={cn(
                  'flex h-11 min-w-11 items-center justify-center rounded-md border px-4 text-sm font-medium transition-colors duration-[var(--app-duration-fast)]',
                  active
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border hover:border-foreground',
                  !available &&
                    'cursor-not-allowed text-muted-foreground line-through opacity-50 hover:border-border',
                )}
              >
                {size.label}
              </button>
            );
          })}
        </div>
        {hasColors && !colorId && (
          <p className="mt-2 text-xs text-muted-foreground">
            Selecione uma cor para ver os tamanhos disponíveis.
          </p>
        )}
      </motion.div>

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={7}
        className="mt-8"
      >
        <Button
          size="lg"
          className="w-full"
          disabled={!canAdd}
          onClick={handleAdd}
        >
          {confirmed ? (
            <>
              <Check className="size-5" aria-hidden="true" />
              Adicionado
            </>
          ) : (
            <>
              <ShoppingBag className="size-5" aria-hidden="true" />
              Adicionar à sacola
            </>
          )}
        </Button>
        {selectedSize && !isSizeAvailable(selectedSize) && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="mt-2 w-full"
            onClick={() => setStockAlertOpen(true)}
          >
            <Bell className="size-4" aria-hidden="true" />
            Avise-me quando voltar
          </Button>
        )}
        {!canAdd && (
          <p className="mt-3 text-center text-xs text-muted-foreground">
            {hasColors && !colorId
              ? 'Selecione cor e tamanho para continuar.'
              : 'Selecione um tamanho para continuar.'}
          </p>
        )}
        <div className="mt-4 flex justify-center">
          <ShareButton title={product.name} text={`Veja ${product.name}`} />
        </div>

        <div className="mt-6">
          <ProductShippingCalculator productId={product.id} />
        </div>
      </motion.div>

      <StockAlertModal
        open={stockAlertOpen}
        onClose={() => setStockAlertOpen(false)}
        productId={product.id}
        productName={product.name}
        sizeLabel={selectedSize?.label ?? ''}
        colorName={selectedColor?.name ?? undefined}
      />
    </div>
  );
}

/**
 * Skeleton fiel do {@link PurchasePanel}.
 *
 * Espelha a hierarquia da coluna de compra — eyebrow, título amplo, preço,
 * descrição em múltiplas linhas, swatches de cor, seleção de tamanho e o CTA de
 * largura total — com as mesmas margens verticais do painel real.
 */
export function PurchasePanelSkeleton() {
  return (
    <div>
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-2 h-9 w-3/4 sm:h-10" />

      <div className="mt-4 flex items-center gap-3">
        <Skeleton className="h-6 w-28" />
      </div>

      <div className="mt-5 space-y-2">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-11/12" />
        <Skeleton className="h-3.5 w-2/3" />
      </div>

      <div className="mt-6">
        <Skeleton className="mb-2 h-3.5 w-10" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-7 w-20 rounded-full" />
          ))}
        </div>
      </div>

      <div className="mt-8">
        <Skeleton className="mb-3 h-3.5 w-16" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="size-11 rounded" />
          ))}
        </div>
      </div>

      <Skeleton className="mt-8 h-12 w-full" />
    </div>
  );
}

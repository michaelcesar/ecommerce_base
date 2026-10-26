'use client';

import { ShoppingBag } from 'lucide-react';

import { useCart } from '@/contexts/cart-context';

/**
 * Botão de ação da sacola no Header.
 *
 * Exibe o ícone de sacola e, quando há itens, um badge com a contagem total.
 * Ao clicar, abre o CartDrawer via contexto.
 */
export function CartButton() {
  const { totalItems, openDrawer } = useCart();

  return (
    <button
      type="button"
      aria-label={`Abrir sacola${totalItems > 0 ? ` (${totalItems} ${totalItems === 1 ? 'item' : 'itens'})` : ''}`}
      className="relative text-foreground transition-opacity hover:opacity-60"
      onClick={openDrawer}
    >
      <ShoppingBag className="size-5" aria-hidden="true" />
      {totalItems > 0 ? (
        <span
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] font-bold text-background"
        >
          {totalItems > 9 ? '9+' : totalItems}
        </span>
      ) : null}
    </button>
  );
}

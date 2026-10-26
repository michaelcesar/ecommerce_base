'use client';

import { Heart } from 'lucide-react';

import { useCustomerAuth } from '@/contexts/customer-auth-context';
import { useWishlist } from '@/hooks/useWishlist';
import { cn } from '@/lib/utils';

/**
 * Botão circular de favoritar/desfavoritar um produto.
 *
 * Quando o cliente não está autenticado, abre o modal de login em vez de
 * tentar a operação. É um `<button type="button">` com `aria-pressed` para
 * leitores de tela e estado visual via preenchimento do ícone.
 *
 * @param props.productId - ID do produto a alternar.
 * @param props.className - Classes extras (posicionamento).
 */
export function WishlistButton({
  productId,
  className,
}: {
  productId: string;
  className?: string;
}) {
  const { isLoggedIn, isFavorite, toggle } = useWishlist();
  const { openAuthModal } = useCustomerAuth();
  const active = isFavorite(productId);

  const handleClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isLoggedIn) {
      openAuthModal('login');
      return;
    }
    toggle(productId);
  };

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      onClick={handleClick}
      className={cn(
        'flex size-9 items-center justify-center rounded-full border border-border bg-background/80 backdrop-blur-sm transition-colors',
        active
          ? 'text-destructive hover:bg-destructive/10'
          : 'text-foreground/70 hover:text-foreground hover:bg-background',
        className,
      )}
    >
      <Heart
        className={cn('size-4', active && 'fill-current')}
        aria-hidden="true"
      />
    </button>
  );
}

'use client';

import Link from 'next/link';

import { Container } from '@/components/atoms/Container';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import {
  ProductGrid,
  ProductGridSkeleton,
} from '@/components/organisms/ProductGrid';
import { Button } from '@/components/ui/button';
import { useCustomerAuth } from '@/contexts/customer-auth-context';
import { useWishlist } from '@/hooks/useWishlist';

/**
 * Página de produtos favoritados pelo cliente.
 *
 * Quando o cliente ainda não está logado, exibe um chamado para autenticar
 * em vez da grade vazia. Quando está logado mas a wishlist está vazia,
 * convida a voltar para o catálogo.
 */
export default function FavoritesPage() {
  const { items, isLoading, isLoggedIn } = useWishlist();
  const { openAuthModal } = useCustomerAuth();

  return (
    <Container className="py-16 sm:py-24">
      <SectionHeader
        eyebrow="Sua seleção"
        title="Favoritos"
        description="As peças que você está namorando. Compartilhe ou volte aqui quando estiver pronto."
      />

      <div className="mt-12">
        {!isLoggedIn ? (
          <div className="rounded-xl border border-border bg-muted/20 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              Faça login para ver e sincronizar os seus favoritos em qualquer
              dispositivo.
            </p>
            <Button className="mt-5" onClick={() => openAuthModal('login')}>
              Entrar
            </Button>
          </div>
        ) : isLoading ? (
          <ProductGridSkeleton count={8} />
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-border bg-muted/20 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              Você ainda não favoritou nenhuma peça.
            </p>
            <Button asChild className="mt-5" variant="outline">
              <Link href="/produtos">Explorar o catálogo</Link>
            </Button>
          </div>
        ) : (
          <ProductGrid products={items} />
        )}
      </div>
    </Container>
  );
}

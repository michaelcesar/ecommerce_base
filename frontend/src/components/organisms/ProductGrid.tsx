import { EmptyState } from '@/components/molecules/EmptyState';
import {
  ProductCard,
  ProductCardSkeleton,
} from '@/components/molecules/ProductCard';
import type { Product } from '@/types/catalog';

/**
 * Grade responsiva de produtos.
 *
 * Renderiza os cartões em 1→2→3→4 colunas conforme o breakpoint. Quando não há
 * itens, exibe um {@link EmptyState} no lugar, garantindo que a vitrine nunca
 * fique visualmente "quebrada".
 *
 * @param props.products - Produtos a exibir.
 * @param props.priorityCount - Quantos cartões iniciais priorizam a imagem.
 */
export function ProductGrid({
  products,
  priorityCount = 4,
}: {
  products: Product[];
  priorityCount?: number;
}) {
  if (products.length === 0) {
    return (
      <EmptyState
        title="Nenhum produto encontrado"
        description="Ajuste os filtros ou volte em breve para conferir novidades."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={index < priorityCount}
          index={index}
        />
      ))}
    </div>
  );
}

/**
 * Skeleton fiel da {@link ProductGrid}.
 *
 * Usa a mesma grade responsiva (1→2→3→4 colunas) e os mesmos espaçamentos do
 * componente real, preenchida com {@link ProductCardSkeleton}, de modo que o
 * placeholder ocupe precisamente o espaço da grade carregada.
 *
 * @param props.count - Quantidade de cartões-fantasma (padrão: 8).
 */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

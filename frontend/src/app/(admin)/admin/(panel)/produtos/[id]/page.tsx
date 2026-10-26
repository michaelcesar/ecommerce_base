'use client';

import { useParams } from 'next/navigation';

import { Skeleton } from '@/components/ui/skeleton';
import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { EmptyState } from '@/components/molecules/EmptyState';
import {
  ProductForm,
  ProductFormSkeleton,
} from '@/components/organisms/ProductForm';
import { useAdminProduct } from '@/hooks/useAdminProducts';

/**
 * Página de edição de produto.
 *
 * Carrega o produto pelo `id` da rota e renderiza o formulário (galeria
 * incluída na própria seção interna). Trata carregamento (skeleton) e
 * ausência (estado vazio).
 */
export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const { data: product, isLoading } = useAdminProduct(params.id);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <Skeleton className="h-7 w-64" />
          <Skeleton className="mt-2 h-4 w-32" />
        </div>
        <ProductFormSkeleton />
      </div>
    );
  }

  if (!product) {
    return (
      <EmptyState
        title="Produto não encontrado"
        description="O produto pode ter sido removido."
      />
    );
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title={product.name}
        description={`SKU ${product.sku}`}
      />
      <ProductForm product={product} />
    </div>
  );
}

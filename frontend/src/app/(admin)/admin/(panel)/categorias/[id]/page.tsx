'use client';

import { useParams } from 'next/navigation';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { EmptyState } from '@/components/molecules/EmptyState';
import {
  CategoryForm,
  CategoryFormSkeleton,
} from '@/components/organisms/CategoryForm';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminCategory } from '@/hooks/useAdminCategories';

/**
 * Página de edição de categoria.
 *
 * Carrega a categoria pelo `id` da rota e renderiza o formulário. Trata
 * estados de carregamento (skeleton) e ausência (estado vazio).
 */
export default function EditCategoryPage() {
  const params = useParams<{ id: string }>();
  const { data: category, isLoading } = useAdminCategory(params.id);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <Skeleton className="h-7 w-64" />
          <Skeleton className="mt-2 h-4 w-32" />
        </div>
        <CategoryFormSkeleton />
      </div>
    );
  }

  if (!category) {
    return (
      <EmptyState
        title="Categoria não encontrada"
        description="A categoria pode ter sido removida."
      />
    );
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title={category.name}
        description={`Slug ${category.slug}`}
      />
      <CategoryForm category={category} />
    </div>
  );
}

'use client';

import { useParams } from 'next/navigation';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { EmptyState } from '@/components/molecules/EmptyState';
import {
  CollectionForm,
  CollectionFormSkeleton,
} from '@/components/organisms/CollectionForm';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminCollection } from '@/hooks/useAdminCollections';

/**
 * Página de edição de coleção.
 *
 * Carrega a coleção pelo `id` da rota e renderiza o formulário. Trata
 * estados de carregamento (skeleton) e ausência (estado vazio).
 */
export default function EditCollectionPage() {
  const params = useParams<{ id: string }>();
  const { data: collection, isLoading } = useAdminCollection(params.id);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <Skeleton className="h-7 w-64" />
          <Skeleton className="mt-2 h-4 w-32" />
        </div>
        <CollectionFormSkeleton />
      </div>
    );
  }

  if (!collection) {
    return (
      <EmptyState
        title="Coleção não encontrada"
        description="A coleção pode ter sido removida."
      />
    );
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title={collection.name}
        description={`Slug ${collection.slug}`}
      />
      <CollectionForm collection={collection} />
    </div>
  );
}

'use client';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { CollectionForm } from '@/components/organisms/CollectionForm';

/**
 * Página de criação de coleção.
 *
 * Renderiza o {@link CollectionForm} em modo de criação; após salvar,
 * redireciona para a listagem.
 */
export default function NewCollectionPage() {
  return (
    <div>
      <AdminPageHeader
        title="Nova coleção"
        description="Preencha as informações da coleção."
      />
      <CollectionForm />
    </div>
  );
}

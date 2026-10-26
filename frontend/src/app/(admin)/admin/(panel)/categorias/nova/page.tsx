'use client';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { CategoryForm } from '@/components/organisms/CategoryForm';

/**
 * Página de criação de categoria.
 *
 * Renderiza o {@link CategoryForm} em modo de criação; após salvar,
 * redireciona para a listagem.
 */
export default function NewCategoryPage() {
  return (
    <div>
      <AdminPageHeader
        title="Nova categoria"
        description="Preencha as informações da categoria."
      />
      <CategoryForm />
    </div>
  );
}

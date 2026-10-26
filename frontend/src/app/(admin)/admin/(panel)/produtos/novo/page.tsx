'use client';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { ProductForm } from '@/components/organisms/ProductForm';

/**
 * Página de criação de produto.
 *
 * Renderiza o {@link ProductForm} em modo de criação. Após salvar, o formulário
 * redireciona para a edição, onde a galeria de imagens pode ser composta.
 */
export default function NewProductPage() {
  return (
    <div>
      <AdminPageHeader
        title="Novo produto"
        description="Preencha as informações do produto. A galeria de imagens fica disponível após o primeiro salvamento."
      />
      <ProductForm />
    </div>
  );
}

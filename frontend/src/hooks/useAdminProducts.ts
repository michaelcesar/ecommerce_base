import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { productsApi, type AdminListParams } from '@/services/admin.service';
import type { ProductInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-products'] as const,
  list: (params: AdminListParams) =>
    ['admin-products', 'list', params] as const,
  detail: (id: string) => ['admin-products', 'detail', id] as const,
};

/**
 * Lista produtos (qualquer status) para gestão.
 *
 * @param params - Paginação e busca.
 */
export function useAdminProducts(params: AdminListParams) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => productsApi.list(params),
  });
}

/**
 * Carrega um produto por id para edição. A query só dispara quando há `id`.
 *
 * @param id - Identificador do produto (ou indefinido em modo de criação).
 */
export function useAdminProduct(id: string | undefined) {
  return useQuery({
    queryKey: KEYS.detail(id ?? ''),
    queryFn: () => productsApi.getOne(id as string),
    enabled: Boolean(id),
  });
}

/**
 * Cria um produto.
 */
export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ProductInput) => productsApi.create(data),
    onSuccess: (product) => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Produto criado', {
        description: `"${product.name}" está disponível na listagem.`,
      });
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(
          error,
          'Falha ao criar produto. Verifique os campos obrigatórios.',
        ),
      ),
  });
}

/**
 * Atualiza um produto.
 */
export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProductInput> }) =>
      productsApi.update(id, data),
    onSuccess: (product) => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Produto atualizado', {
        description: `As alterações em "${product.name}" foram salvas.`,
      });
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(
          error,
          'Falha ao atualizar produto. Verifique os campos.',
        ),
      ),
  });
}

/**
 * Remove um produto.
 */
export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productsApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Produto removido', {
        description: 'A peça não aparece mais na listagem.',
      });
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(
          error,
          'Falha ao remover produto. Pode estar referenciado em pedidos ativos.',
        ),
      ),
  });
}

/**
 * Duplica um produto existente, copiando cores, tamanhos, variantes,
 * composição e vínculos com coleções (imagens não são copiadas).
 *
 * O backend gera nome/slug/SKU únicos e força o status a `DRAFT`.
 */
export function useDuplicateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productsApi.duplicate(id),
    onSuccess: (product) => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Produto duplicado', {
        description: `"${product.name}" foi criado como rascunho.`,
      });
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Falha ao duplicar produto.')),
  });
}

/**
 * Adiciona imagens da biblioteca de mídia à galeria por URL, sem re-upload.
 */
export function useAddProductImagesByUrl() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, urls }: { id: string; urls: string[] }) =>
      productsApi.addImagesByUrl(id, urls),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Falha ao adicionar imagens da biblioteca.'),
      ),
  });
}

/**
 * Faz upload de imagens para a galeria de um produto.
 *
 * O callback `onProgress` recebe o percentual de bytes enviados; usado pela UI
 * para exibir uma notificação de progresso em segundo plano (não chama toasts
 * de sucesso aqui — quem dispara a mutação controla a notificação).
 */
export function useUploadProductImages() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      files,
      onProgress,
    }: {
      id: string;
      files: File[];
      onProgress?: (percent: number) => void;
    }) => productsApi.uploadImages(id, files, onProgress),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(
          error,
          'Falha no upload. Algumas imagens não foram enviadas.',
        ),
      ),
  });
}

/**
 * Remove uma imagem da galeria de um produto.
 */
export function useRemoveProductImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, imageId }: { id: string; imageId: string }) =>
      productsApi.removeImage(id, imageId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Imagem removida', {
        description: 'A galeria foi atualizada.',
      });
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Falha ao remover imagem.')),
  });
}

/**
 * Reordena a galeria de imagens de um produto.
 */
export function useReorderProductImages() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      images,
    }: {
      id: string;
      images: { id: string; position: number }[];
    }) => productsApi.reorderImages(id, images),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(
          error,
          'Falha ao reordenar. A nova ordem das imagens não foi salva.',
        ),
      ),
  });
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { categoriesApi, type AdminListParams } from '@/services/admin.service';
import type { CategoryInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-categories'] as const,
  list: (params: AdminListParams) =>
    ['admin-categories', 'list', params] as const,
  detail: (id: string) => ['admin-categories', 'detail', id] as const,
};

/**
 * Lista categorias para gestão.
 *
 * @param params - Paginação e busca.
 */
export function useAdminCategories(params: AdminListParams) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => categoriesApi.list(params),
  });
}

/**
 * Carrega uma categoria por id (para o formulário de edição). A query só
 * dispara quando há `id`.
 */
export function useAdminCategory(id: string | undefined) {
  return useQuery({
    queryKey: KEYS.detail(id ?? ''),
    queryFn: () => categoriesApi.getOne(id as string),
    enabled: Boolean(id),
  });
}

/**
 * Cria uma categoria, invalidando a listagem e notificando o resultado.
 */
export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CategoryInput) => categoriesApi.create(data),
    onSuccess: (category) => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Categoria criada', {
        description: `"${category.name}" já pode ser usada nos produtos.`,
      });
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(
          error,
          'Falha ao criar categoria. Verifique se o nome ou slug não está em uso.',
        ),
      ),
  });
}

/**
 * Atualiza uma categoria existente.
 */
export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CategoryInput }) =>
      categoriesApi.update(id, data),
    onSuccess: (category) => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Categoria atualizada', {
        description: `As alterações em "${category.name}" foram salvas.`,
      });
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Falha ao atualizar categoria.')),
  });
}

/**
 * Remove uma categoria.
 */
export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoriesApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Categoria removida', {
        description: 'Deixou de aparecer nos filtros da vitrine.',
      });
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(
          error,
          'Falha ao remover categoria. Pode estar em uso por produtos ativos.',
        ),
      ),
  });
}

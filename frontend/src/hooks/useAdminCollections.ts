import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { collectionsApi, type AdminListParams } from '@/services/admin.service';
import type { CollectionInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-collections'] as const,
  list: (params: AdminListParams) =>
    ['admin-collections', 'list', params] as const,
  detail: (id: string) => ['admin-collections', 'detail', id] as const,
};

/**
 * Lista coleções para gestão.
 *
 * @param params - Paginação e busca.
 */
export function useAdminCollections(params: AdminListParams) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => collectionsApi.list(params),
  });
}

/**
 * Carrega uma coleção por id (para o formulário de edição). A query só
 * dispara quando há `id`.
 */
export function useAdminCollection(id: string | undefined) {
  return useQuery({
    queryKey: KEYS.detail(id ?? ''),
    queryFn: () => collectionsApi.getOne(id as string),
    enabled: Boolean(id),
  });
}

/**
 * Cria uma coleção.
 */
export function useCreateCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CollectionInput) => collectionsApi.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Coleção criada.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível criar a coleção.')),
  });
}

/**
 * Atualiza uma coleção existente.
 */
export function useUpdateCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CollectionInput }) =>
      collectionsApi.update(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Coleção atualizada.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível atualizar a coleção.'),
      ),
  });
}

/**
 * Remove uma coleção.
 */
export function useDeleteCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => collectionsApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Coleção removida.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível remover a coleção.'),
      ),
  });
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { fabricsApi, type AdminListParams } from '@/services/admin.service';
import type { FabricInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-fabrics'] as const,
  list: (params?: AdminListParams) =>
    ['admin-fabrics', 'list', params] as const,
  detail: (id: string) => ['admin-fabrics', 'detail', id] as const,
};

/**
 * Lista os tipos de tecido (gestão e opções de badge), com suporte a paginação.
 *
 * @param params - Filtros opcionais; passe `{ limit: 100 }` para selects.
 */
export function useAdminFabrics(params?: AdminListParams) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => fabricsApi.list(params),
  });
}

/**
 * Cria um tecido.
 */
export function useCreateFabric() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: FabricInput) => fabricsApi.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Tecido criado.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível criar o tecido.')),
  });
}

/**
 * Atualiza um tecido existente.
 */
export function useUpdateFabric() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: FabricInput }) =>
      fabricsApi.update(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Tecido atualizado.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível atualizar o tecido.'),
      ),
  });
}

/**
 * Remove um tecido.
 */
export function useDeleteFabric() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => fabricsApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Tecido removido.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível remover o tecido.')),
  });
}

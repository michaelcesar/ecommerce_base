import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { kitsApi, type AdminListParams } from '@/services/admin.service';
import type { KitInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-kits'] as const,
  list: (params: AdminListParams) => ['admin-kits', 'list', params] as const,
  detail: (id: string) => ['admin-kits', 'detail', id] as const,
};

/**
 * Lista kits do CMS com paginação e busca.
 *
 * @param params - Paginação e termo de busca.
 */
export function useAdminKits(params: AdminListParams) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => kitsApi.list(params),
  });
}

/**
 * Cria um kit.
 */
export function useCreateKit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: KitInput) => kitsApi.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Kit criado.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Erro ao salvar kit.')),
  });
}

/**
 * Atualiza um kit existente.
 */
export function useUpdateKit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<KitInput> }) =>
      kitsApi.update(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Kit atualizado.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Erro ao salvar kit.')),
  });
}

/**
 * Remove um kit.
 */
export function useDeleteKit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => kitsApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Kit removido.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível remover o kit.')),
  });
}

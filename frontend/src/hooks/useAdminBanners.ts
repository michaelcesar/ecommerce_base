import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { bannersApi, type AdminListParams } from '@/services/admin.service';
import type { BannerInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-banners'] as const,
  list: (params?: AdminListParams) =>
    ['admin-banners', 'list', params] as const,
  detail: (id: string) => ['admin-banners', 'detail', id] as const,
};

/**
 * Lista banners para gestão, com suporte a paginação e busca.
 *
 * @param params - Filtros opcionais de paginação e busca.
 */
export function useAdminBanners(params?: AdminListParams) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => bannersApi.list(params),
  });
}

/**
 * Cria um banner.
 */
export function useCreateBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: BannerInput) => bannersApi.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Banner criado.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível criar o banner.')),
  });
}

/**
 * Atualiza um banner existente.
 */
export function useUpdateBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: BannerInput }) =>
      bannersApi.update(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Banner atualizado.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível atualizar o banner.'),
      ),
  });
}

/**
 * Reordena os banners persistindo as novas posições.
 *
 * A página gerencia a ordem local via `useState`; aqui apenas persiste
 * e invalida o cache no final.
 */
export function useReorderBanners() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => bannersApi.reorder(ids),
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'A ordem dos destaques não foi salva.'),
      ),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
    },
  });
}

/**
 * Remove um banner.
 */
export function useDeleteBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => bannersApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Banner removido.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível remover o banner.')),
  });
}

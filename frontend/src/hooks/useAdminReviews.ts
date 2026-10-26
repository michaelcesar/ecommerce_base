import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  reviewsAdminApi,
  type AdminListParams,
} from '@/services/admin.service';
import type { ReviewStatus } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-reviews'] as const,
  list: (params?: AdminListParams, status?: ReviewStatus) =>
    ['admin-reviews', 'list', status, params] as const,
};

/**
 * Lista avaliações para moderação, com filtro de status e paginação.
 *
 * @param params - Filtros opcionais de paginação e busca.
 * @param status - Filtro de status (PENDING, APPROVED, REJECTED).
 */
export function useAdminReviews(
  params?: AdminListParams,
  status?: ReviewStatus,
) {
  return useQuery({
    queryKey: KEYS.list(params, status),
    queryFn: () => reviewsAdminApi.list({ ...params, status }),
  });
}

/** Aprova ou rejeita uma avaliação. */
export function useModerateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ReviewStatus }) =>
      reviewsAdminApi.moderate(id, status),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Avaliação moderada.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível moderar a avaliação.'),
      ),
  });
}

/** Remove uma avaliação. */
export function useDeleteReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reviewsAdminApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Avaliação removida.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível remover a avaliação.'),
      ),
  });
}

'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { reviewsClientApi } from '@/services/reviews.service';
import type { ReviewInput } from '@/types/admin';
import { apiClient, unwrap } from '@/lib/api-client';
import { apiErrorMessage } from '@/lib/utils';
import type { Review, ReviewSummary } from '@/types/admin';

const KEYS = {
  list: (productId: string) => ['product-reviews', 'list', productId] as const,
  summary: (productId: string) =>
    ['product-reviews', 'summary', productId] as const,
};

/** Lista avaliações aprovadas no cliente (revalida ao adicionar nova). */
export function useProductReviews(productId: string) {
  return useQuery({
    queryKey: KEYS.list(productId),
    queryFn: () =>
      unwrap<Review[]>(apiClient.get(`/reviews/product/${productId}`)),
    enabled: Boolean(productId),
  });
}

/** Resumo agregado (média + buckets). */
export function useProductReviewSummary(productId: string) {
  return useQuery({
    queryKey: KEYS.summary(productId),
    queryFn: () =>
      unwrap<ReviewSummary>(
        apiClient.get(`/reviews/product/${productId}/summary`),
      ),
    enabled: Boolean(productId),
  });
}

/** Cria uma avaliação (vai para `PENDING` até moderação). */
export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ReviewInput) => reviewsClientApi.create(data),
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: KEYS.list(vars.productId) });
      void qc.invalidateQueries({ queryKey: KEYS.summary(vars.productId) });
      toast.success('Avaliação enviada. Vamos publicar após moderação.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível enviar sua avaliação.'),
      ),
  });
}

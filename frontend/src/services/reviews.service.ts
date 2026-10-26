import { apiClient, unwrap } from '@/lib/api-client';
import type { Review, ReviewInput } from '@/types/admin';

/**
 * API de reviews client-side (criação).
 *
 * Para leitura em Server Components, use `fetchProductReviews` e
 * `fetchReviewSummary` de `reviews.server.ts`.
 *
 * Criação é via cliente autenticado opcionalmente — convidados também podem
 * avaliar (vai para moderação `PENDING`).
 */
/** Cria uma avaliação (vai para moderação). */
export const reviewsClientApi = {
  create: (data: ReviewInput) =>
    unwrap<Review>(apiClient.post('/reviews', data)),
};

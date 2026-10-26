import { serverGet } from '@/lib/server-api';
import type { Review, ReviewSummary } from '@/types/admin';

/**
 * Avaliações de produto para Server Components (Next.js cache).
 *
 * Arquivo server-only — não importar em hooks ou Client Components.
 * Para criação de reviews, use `reviewsClientApi` em `reviews.service.ts`.
 *
 * @param productId - UUID do produto.
 */
export async function fetchProductReviews(
  productId: string,
): Promise<Review[]> {
  const result = await serverGet<Review[]>(`/reviews/product/${productId}`, {
    revalidate: 60,
    tags: [`reviews:${productId}`],
  });
  return result ?? [];
}

/**
 * Resumo agregado de avaliações (média + buckets por estrela).
 *
 * @param productId - UUID do produto.
 */
export async function fetchReviewSummary(
  productId: string,
): Promise<ReviewSummary> {
  const result = await serverGet<ReviewSummary>(
    `/reviews/product/${productId}/summary`,
    { revalidate: 60, tags: [`reviews:${productId}`] },
  );
  return (
    result ?? {
      total: 0,
      average: 0,
      buckets: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    }
  );
}

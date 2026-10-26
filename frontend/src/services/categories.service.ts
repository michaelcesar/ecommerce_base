import { serverGet } from '@/lib/server-api';
import type { Paginated } from '@/types/api';
import type { Category } from '@/types/catalog';

/**
 * Busca as categorias disponíveis (Server Component).
 *
 * @param limit - Quantidade máxima de categorias.
 * @returns Lista de categorias (vazia em caso de ausência).
 */
export async function fetchCategories(limit = 12): Promise<Category[]> {
  const result = await serverGet<Paginated<Category>>(
    `/categories?limit=${limit}`,
    { revalidate: 300, tags: ['categories'] },
  );
  return result?.items ?? [];
}

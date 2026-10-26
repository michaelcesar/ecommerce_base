import { serverGet } from '@/lib/server-api';
import type { Paginated } from '@/types/api';
import type { Collection } from '@/types/catalog';

/**
 * Busca as coleções (ordenadas com as destacadas primeiro, no backend).
 *
 * @param limit - Quantidade máxima de coleções.
 * @returns Lista de coleções (vazia em caso de ausência).
 */
export async function fetchCollections(limit = 6): Promise<Collection[]> {
  const result = await serverGet<Paginated<Collection>>(
    `/collections?limit=${limit}`,
    { revalidate: 0, tags: ['collections'] },
  );
  return result?.items ?? [];
}

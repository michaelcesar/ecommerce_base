import { serverGet } from '@/lib/server-api';
import type { Banner } from '@/types/admin';

/**
 * Busca os banners ativos do destaque (home), ordenados pela `position`.
 *
 * @returns Lista de banners ativos; vazia se nenhum estiver disponível.
 */
export async function fetchActiveBanners(): Promise<Banner[]> {
  const result = await serverGet<Banner[]>('/banners/active', {
    revalidate: 300,
    tags: ['banners'],
  });
  return result ?? [];
}

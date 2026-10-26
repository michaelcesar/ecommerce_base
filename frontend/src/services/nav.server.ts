import { serverGet } from '@/lib/server-api';
import type { NavItemPublic } from '@/types/admin';

/**
 * Retorna a árvore de navegação pública via Server Component (Next.js cache).
 *
 * Arquivo server-only — não importar em hooks ou Client Components.
 *
 * @returns Lista de itens de topo com subitens e coleções em destaque.
 */
export async function fetchNavTree(): Promise<NavItemPublic[]> {
  const result = await serverGet<NavItemPublic[]>('/nav', {
    revalidate: 60,
    tags: ['nav'],
  });
  return result ?? [];
}

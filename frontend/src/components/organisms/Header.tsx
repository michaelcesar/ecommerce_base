import { HeaderClient } from '@/components/organisms/HeaderClient';
import { fetchNavTree } from '@/services/nav.server';

/**
 * Header da vitrine — Server Component que carrega a árvore de menu via SSR
 * e passa para o {@link HeaderClient} interativo.
 *
 * O resultado é cacheado pelo Next.js (revalidate: 60s, tag "nav") e
 * revalidado via `revalidateTag('nav')` sempre que o CMS alterar o menu.
 */
export async function Header() {
  const nav = await fetchNavTree();
  return <HeaderClient nav={nav} />;
}

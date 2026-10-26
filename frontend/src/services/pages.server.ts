import { serverGet } from '@/lib/server-api';
import type { FaqItem, InstitutionalPage } from '@/types/admin';

/**
 * Páginas institucionais publicadas para Server Components.
 *
 * Arquivo server-only — não importar em hooks ou Client Components.
 * Para CRUD do CMS, use `pagesAdminApi` e `faqAdminApi` em `pages.service.ts`.
 */
export async function fetchPublishedPages(): Promise<InstitutionalPage[]> {
  const result = await serverGet<InstitutionalPage[]>('/pages', {
    revalidate: 300,
    tags: ['pages'],
  });
  return result ?? [];
}

/** @param slug - Slug da página institucional. */
export async function fetchPageBySlug(
  slug: string,
): Promise<InstitutionalPage | null> {
  return serverGet<InstitutionalPage>(`/pages/slug/${slug}`, {
    revalidate: 300,
    tags: [`page:${slug}`],
  });
}

/** Lista de itens de FAQ publicados. */
export async function fetchFaqItems(): Promise<FaqItem[]> {
  const result = await serverGet<FaqItem[]>('/faq', {
    revalidate: 300,
    tags: ['faq'],
  });
  return result ?? [];
}

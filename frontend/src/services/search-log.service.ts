import { publicApi } from '@/lib/api-client';

/**
 * Registra uma busca da vitrine para alimentar o relatório de "top buscas
 * sem resultado". Endpoint público, fire-and-forget (não bloqueia a UI).
 */
export function logSearch(term: string, resultCount: number): void {
  void publicApi
    .post('/reports/search-log', { term, resultCount })
    .catch(() => undefined);
}

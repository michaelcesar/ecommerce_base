/**
 * Metadados de paginação que acompanham uma listagem.
 */
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/**
 * Resultado paginado genérico.
 *
 * @typeParam T - Tipo de cada item da página.
 */
export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

/**
 * Monta um {@link PaginatedResult} a partir dos itens e do total absoluto.
 *
 * Centraliza o cálculo dos metadados (total de páginas, navegação) para evitar
 * duplicação entre os serviços de listagem.
 *
 * @param items - Itens da página atual.
 * @param total - Total de registros que satisfazem o filtro.
 * @param page - Página atual (base 1).
 * @param limit - Tamanho da página.
 * @returns Estrutura paginada pronta para resposta.
 */
export function buildPaginatedResult<T>(
  items: T[],
  total: number,
  page: number,
  limit: number,
): PaginatedResult<T> {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    items,
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

/**
 * Tipos do contrato HTTP compartilhados com a API.
 *
 * Espelham os envelopes padronizados do backend (`TransformInterceptor` e
 * paginação), permitindo desembrulhar respostas de forma tipada.
 */

/** Envelope de sucesso devolvido por toda a API. */
export interface ApiEnvelope<T> {
  data: T;
  timestamp: string;
}

/** Metadados de paginação. */
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/** Resultado paginado genérico. */
export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

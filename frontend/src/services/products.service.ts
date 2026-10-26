import { serverGet } from '@/lib/server-api';
import type { Paginated } from '@/types/api';
import type { Product, ProductDetail } from '@/types/catalog';

/**
 * Filtros aceitos pela listagem pública de produtos.
 */
export interface ProductFilters {
  page?: number;
  limit?: number;
  category?: string;
  collection?: string;
  search?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'name_asc';
  /** Tamanhos selecionados, separados por vírgula (ex.: "P,M,GG"). */
  sizes?: string;
  /** Preço mínimo em reais (aceita decimal). */
  minPrice?: number;
  /** Preço máximo em reais (aceita decimal). */
  maxPrice?: number;
}

/** Página vazia usada como fallback seguro quando a API não retorna itens. */
const EMPTY_PAGE: Paginated<Product> = {
  items: [],
  meta: {
    total: 0,
    page: 1,
    limit: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  },
};

/**
 * Converte os filtros em uma query string, omitindo valores indefinidos.
 *
 * @param filters - Filtros de listagem.
 * @returns Query string pronta (sem o "?") ou string vazia.
 */
function toQueryString(filters: ProductFilters): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });
  return params.toString();
}

/**
 * Busca a vitrine paginada de produtos ativos (Server Component).
 *
 * @param filters - Filtros e paginação.
 * @returns Página de produtos (vazia em caso de ausência).
 */
export async function fetchProducts(
  filters: ProductFilters = {},
): Promise<Paginated<Product>> {
  const qs = toQueryString(filters);
  const result = await serverGet<Paginated<Product>>(
    `/products${qs ? `?${qs}` : ''}`,
    { revalidate: 60, tags: ['products'] },
  );
  return result ?? EMPTY_PAGE;
}

/**
 * Busca a ficha de um produto pelo slug, com seus relacionados.
 *
 * @param slug - Slug do produto.
 * @returns Detalhe do produto, ou `null` quando inexistente.
 */
export function fetchProductBySlug(
  slug: string,
): Promise<ProductDetail | null> {
  return serverGet<ProductDetail>(`/products/${slug}`, {
    revalidate: 60,
    tags: [`product:${slug}`],
  });
}

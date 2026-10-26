import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  stockMovementsApi,
  type AdminListParams,
} from '@/services/admin.service';
import type { ProductStockOverview, StockAdjustmentInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-stock-movements'] as const,
  list: (productId?: string, params?: AdminListParams) =>
    ['admin-stock-movements', 'list', productId, params] as const,
  overview: (
    params?: AdminListParams & { search?: string; productId?: string },
  ) => ['admin-stock-overview', params] as const,
};

/**
 * Lista movimentações de estoque (auditoria).
 *
 * @param params    - Filtros de paginação e busca.
 * @param productId - Restringe ao produto informado, se fornecido.
 */
export function useStockMovements(
  params?: AdminListParams,
  productId?: string,
) {
  return useQuery({
    queryKey: KEYS.list(productId, params),
    queryFn: () => stockMovementsApi.list({ productId, ...params }),
  });
}

/**
 * Visão de estoque por produto — lista paginada com totais e variantes.
 *
 * @param params.search    - Filtro parcial pelo nome do produto.
 * @param params.productId - Restringe a um único produto (tela de detalhe).
 */
export function useStockOverview(
  params?: AdminListParams & { search?: string; productId?: string },
) {
  return useQuery<{
    items: ProductStockOverview[];
    meta: { total: number; totalPages: number; page: number };
  }>({
    queryKey: KEYS.overview(params),
    queryFn: () =>
      stockMovementsApi.overview(params) as Promise<{
        items: ProductStockOverview[];
        meta: { total: number; totalPages: number; page: number };
      }>,
  });
}

/** Aplica um ajuste manual de estoque. */
export function useAdjustStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: StockAdjustmentInput) => stockMovementsApi.adjust(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      void qc.invalidateQueries({ queryKey: ['admin-stock-overview'] });
      toast.success('Estoque ajustado.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível ajustar.')),
  });
}

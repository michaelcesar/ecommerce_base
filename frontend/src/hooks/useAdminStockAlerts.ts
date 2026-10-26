import { useQuery } from '@tanstack/react-query';

import {
  stockAlertsAdminApi,
  type AdminListParams,
} from '@/services/admin.service';

const KEYS = {
  all: ['admin-stock-alerts'] as const,
  list: (onlyPending: boolean, params?: AdminListParams) =>
    ['admin-stock-alerts', 'list', onlyPending, params] as const,
};

/**
 * Lista avisos de chegada, com suporte a paginação.
 *
 * @param params      - Filtros de paginação e busca.
 * @param onlyPending - Quando verdadeiro, retorna apenas os pendentes.
 */
export function useAdminStockAlerts(
  params?: AdminListParams,
  onlyPending = true,
) {
  return useQuery({
    queryKey: KEYS.list(onlyPending, params),
    queryFn: () => stockAlertsAdminApi.list({ onlyPending, ...params }),
  });
}

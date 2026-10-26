import { useQuery } from '@tanstack/react-query';

import { dashboardApi } from '@/services/admin.service';

const KEYS = {
  all: ['dashboard'] as const,
  stats: ['dashboard', 'stats'] as const,
};

/**
 * Carrega as estatísticas consolidadas do painel administrativo.
 *
 * @returns Estado da query com {@link DashboardStats}.
 */
export function useDashboardStats() {
  return useQuery({
    queryKey: KEYS.stats,
    queryFn: dashboardApi.stats,
  });
}

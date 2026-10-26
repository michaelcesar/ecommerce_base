import { useQuery } from '@tanstack/react-query';

import { notificationsApi } from '@/services/admin.service';

const KEYS = {
  all: ['admin-notifications'] as const,
  summary: ['admin-notifications', 'summary'] as const,
};

/**
 * Carrega o resumo do sino de notificações do CMS.
 *
 * Atualiza automaticamente a cada 60s para refletir novos pedidos, reviews
 * pendentes e demais alertas sem precisar recarregar a página.
 */
export function useAdminNotifications() {
  return useQuery({
    queryKey: KEYS.summary,
    queryFn: notificationsApi.summary,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
}

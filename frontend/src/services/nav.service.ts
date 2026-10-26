import { apiClient, unwrap } from '@/lib/api-client';
import type { NavItemAdmin, NavItemInput } from '@/types/admin';

/** API de menu de navegação para o CMS (client-side). */
export const navAdminApi = {
  list: () => unwrap<NavItemAdmin[]>(apiClient.get('/nav/admin')),
  create: (data: NavItemInput) =>
    unwrap<NavItemAdmin>(apiClient.post('/nav', data)),
  update: (id: string, data: Partial<NavItemInput>) =>
    unwrap<NavItemAdmin>(apiClient.patch(`/nav/${id}`, data)),
  reorder: (ids: string[]) => apiClient.patch('/nav/reorder', { ids }),
  remove: (id: string) => apiClient.delete(`/nav/${id}`),
};

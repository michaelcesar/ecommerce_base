import { apiClient, unwrap } from '@/lib/api-client';
import type {
  FaqInput,
  FaqItem,
  InstitutionalPage,
  PageInput,
} from '@/types/admin';
import type { Paginated } from '@/types/api';
import type { AdminListParams } from './admin.service';

/**
 * API de páginas e FAQ para o CMS (client-side).
 *
 * Para leitura em Server Components, use as funções de `pages.server.ts`.
 */
export const pagesAdminApi = {
  list: (params?: AdminListParams) =>
    unwrap<Paginated<InstitutionalPage>>(
      apiClient.get('/pages/admin', { params }),
    ),
  get: (id: string) => unwrap<InstitutionalPage>(apiClient.get(`/pages/${id}`)),
  create: (data: PageInput) =>
    unwrap<InstitutionalPage>(apiClient.post('/pages', data)),
  update: (id: string, data: PageInput) =>
    unwrap<InstitutionalPage>(apiClient.patch(`/pages/${id}`, data)),
  reorder: (ids: string[]) => apiClient.patch('/pages/reorder', { ids }),
  remove: (id: string) => apiClient.delete(`/pages/${id}`),
};

export const faqAdminApi = {
  list: (params?: AdminListParams) =>
    unwrap<Paginated<FaqItem>>(apiClient.get('/faq/admin', { params })),
  create: (data: FaqInput) => unwrap<FaqItem>(apiClient.post('/faq', data)),
  update: (id: string, data: FaqInput) =>
    unwrap<FaqItem>(apiClient.patch(`/faq/${id}`, data)),
  remove: (id: string) => apiClient.delete(`/faq/${id}`),
};

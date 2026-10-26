import { apiClient, publicApi, unwrap } from '@/lib/api-client';
import type { NewsletterSubscriber } from '@/types/admin';
import type { Paginated } from '@/types/api';
import type { AdminListParams } from './admin.service';

/** Cliente público da newsletter (footer/popup). */
export const newsletterPublicApi = {
  subscribe: (data: { email: string; name?: string; source?: string }) =>
    unwrap<NewsletterSubscriber>(publicApi.post('/newsletter/subscribe', data)),
  unsubscribe: (email: string) =>
    publicApi.delete(`/newsletter/unsubscribe/${encodeURIComponent(email)}`),
};

/** Cliente admin (lista + broadcast). */
export const newsletterAdminApi = {
  list: (params?: AdminListParams) =>
    unwrap<Paginated<NewsletterSubscriber>>(
      apiClient.get('/newsletter', { params }),
    ),
  broadcast: (subject: string, html: string) =>
    unwrap<{ queued: number }>(
      apiClient.post('/newsletter/broadcast', { subject, html }),
    ),
};

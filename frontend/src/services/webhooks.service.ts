import { apiClient, unwrap } from '@/lib/api-client';
import type { OutboundWebhook, WebhookInput } from '@/types/admin';
import type { Paginated } from '@/types/api';
import type { AdminListParams } from './admin.service';

export const webhooksApi = {
  list: (params?: AdminListParams) =>
    unwrap<Paginated<OutboundWebhook>>(apiClient.get('/webhooks', { params })),
  create: (data: WebhookInput) =>
    unwrap<OutboundWebhook>(apiClient.post('/webhooks', data)),
  update: (id: string, data: WebhookInput) =>
    unwrap<OutboundWebhook>(apiClient.patch(`/webhooks/${id}`, data)),
  remove: (id: string) => apiClient.delete(`/webhooks/${id}`),
};

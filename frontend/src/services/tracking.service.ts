import { apiClient, unwrap } from '@/lib/api-client';
import type {
  CreateTrackingEventInput,
  OrderTrackingEvent,
} from '@/types/admin';

/** Acesso ao rastreio pelo lado admin (autenticado como admin/editor). */
export const trackingAdminApi = {
  list: (orderId: string) =>
    unwrap<OrderTrackingEvent[]>(apiClient.get(`/orders/${orderId}/tracking`)),
  add: (orderId: string, data: CreateTrackingEventInput) =>
    unwrap<OrderTrackingEvent>(
      apiClient.post(`/orders/${orderId}/tracking`, data),
    ),
};

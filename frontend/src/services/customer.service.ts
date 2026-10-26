import axios from 'axios';

import { customerApi, customerUnwrap } from '@/lib/customer-api';
import { customerStorage } from '@/lib/customer-storage';
import { env } from '@/lib/env';
import type { ApiEnvelope } from '@/types/api';
import type { AuthResponse } from '@/types/auth';

/** Item para criação de pedido. */
export interface OrderItemPayload {
  productId: string;
  productName: string;
  sizeLabel: string;
  colorName?: string | null;
  quantity: number;
  unitPrice: number;
}

/** Pedido retornado pela API. */
export interface Order {
  id: string;
  status:
    | 'PENDING_WHATSAPP'
    | 'CONFIRMED'
    | 'PROCESSING'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'CANCELLED';
  total: string;
  trackingCode: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    sizeLabel: string;
    colorName?: string | null;
    quantity: number;
    unitPrice: string;
  }[];
}

/**
 * Serviço de autenticação para clientes da vitrine.
 */
export const customerAuthService = {
  async register(data: {
    name: string;
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const { data: envelope } = await axios.post<ApiEnvelope<AuthResponse>>(
      `${env.apiUrl}/auth/register`,
      data,
    );
    customerStorage.setSession(envelope.data);
    return envelope.data;
  },

  async login(data: {
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const { data: envelope } = await axios.post<ApiEnvelope<AuthResponse>>(
      `${env.apiUrl}/auth/login`,
      data,
    );
    customerStorage.setSession(envelope.data);
    return envelope.data;
  },

  async logout(): Promise<void> {
    await customerApi.post('/auth/logout').catch(() => undefined);
    customerStorage.clear();
  },
};

/**
 * Serviço de pedidos para clientes da vitrine.
 */
export const ordersService = {
  create: (
    items: OrderItemPayload[],
    options?: {
      couponCode?: string | null;
      shipping?: import('@/types/admin').ShippingChoice | null;
      utm?: import('@/lib/utm').UtmAttribution | null;
    },
  ) =>
    customerUnwrap<Order>(
      customerApi.post('/orders', {
        items,
        ...(options?.couponCode && { couponCode: options.couponCode }),
        ...(options?.shipping && { shipping: options.shipping }),
        ...(options?.utm && { utm: options.utm }),
      }),
    ),

  listMine: () => customerUnwrap<Order[]>(customerApi.get('/orders/mine')),

  getOne: (id: string) =>
    customerUnwrap<Order>(customerApi.get(`/orders/mine/${id}`)),
};

/**
 * Serviço de wishlist (requer cliente autenticado).
 */
export const wishlistService = {
  listMine: () =>
    customerUnwrap<import('@/types/catalog').Product[]>(
      customerApi.get('/me/wishlist'),
    ),
  add: (productId: string) => customerApi.post(`/me/wishlist/${productId}`),
  remove: (productId: string) =>
    customerApi.delete(`/me/wishlist/${productId}`),
};

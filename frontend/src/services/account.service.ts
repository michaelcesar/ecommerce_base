import { AxiosError } from 'axios';

import { customerApi, customerUnwrap } from '@/lib/customer-api';
import { publicApi } from '@/lib/api-client';
import type {
  AddressInput,
  CustomerAddress,
  OrderTrackingEvent,
} from '@/types/admin';
import type { AuthUser } from '@/types/auth';

/** Operações de auto-serviço do cliente (perfil + endereços + rastreio). */
export const accountService = {
  updateProfile: (data: { name?: string; email?: string }) =>
    customerUnwrap<{ id: string }>(customerApi.patch('/users/me', data)),

  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return customerUnwrap<AuthUser>(
      customerApi.post('/users/me/avatar', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    );
  },

  changePassword: (current: string, password: string) =>
    customerApi.patch('/users/me/password', { current, password }),

  listAddresses: () =>
    customerUnwrap<CustomerAddress[]>(customerApi.get('/me/addresses')),

  createAddress: (data: AddressInput) =>
    customerUnwrap<CustomerAddress>(customerApi.post('/me/addresses', data)),

  updateAddress: (id: string, data: AddressInput) =>
    customerUnwrap<CustomerAddress>(
      customerApi.patch(`/me/addresses/${id}`, data),
    ),

  removeAddress: (id: string) => customerApi.delete(`/me/addresses/${id}`),

  tracking: (orderId: string) =>
    customerUnwrap<OrderTrackingEvent[]>(
      customerApi.get(`/orders/${orderId}/tracking`),
    ),
};

/**
 * Recuperação de senha (endpoints públicos — usam {@link publicApi}, sem
 * interceptors de autenticação).
 *
 * `request` é silencioso (sucesso 204 mesmo quando o e-mail não existe);
 * `confirm` propaga a mensagem da API em caso de erro para o front exibir.
 */
export const passwordResetService = {
  request: async (email: string): Promise<void> => {
    await publicApi.post('/password-reset/request', { email });
  },
  confirm: async (token: string, password: string): Promise<void> => {
    try {
      await publicApi.post('/password-reset/confirm', { token, password });
    } catch (error) {
      const message =
        error instanceof AxiosError
          ? ((error.response?.data as { message?: string })?.message ??
            'Não foi possível redefinir a senha.')
          : 'Não foi possível redefinir a senha.';
      throw new Error(message);
    }
  },
};

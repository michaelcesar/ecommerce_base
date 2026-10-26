import { apiClient, unwrap } from '@/lib/api-client';
import type { TwoFactorSetup } from '@/types/admin';

export const twoFactorApi = {
  setup: () => unwrap<TwoFactorSetup>(apiClient.post('/me/2fa/setup')),
  confirm: (token: string) =>
    unwrap<void>(apiClient.post('/me/2fa/confirm', { token })),
  disable: (token: string) => apiClient.delete('/me/2fa', { data: { token } }),
};

import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { customerStorage } from './customer-storage';
import { env } from './env';
import type { ApiEnvelope } from '@/types/api';

/**
 * Cliente HTTP autenticado para o cliente da vitrine.
 *
 * Separado do `apiClient` do CMS para evitar conflito de tokens. Injeta o
 * access token do cliente e renova a sessão automaticamente em caso de 401.
 */
export const customerApi = axios.create({
  baseURL: env.apiUrl,
  headers: { 'Content-Type': 'application/json' },
});

customerApi.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = customerStorage.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

customerApi.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const refreshToken = customerStorage.getRefreshToken();

    const shouldRefresh =
      error.response?.status === 401 &&
      original &&
      !original._retried &&
      refreshToken &&
      !original.url?.includes('/auth/');

    if (!shouldRefresh) return Promise.reject(error);

    original._retried = true;
    try {
      const { data } = await axios.post<
        ApiEnvelope<{ accessToken: string; refreshToken: string }>
      >(`${env.apiUrl}/auth/refresh`, { refreshToken });

      customerStorage.setSession({
        accessToken: data.data.accessToken,
        refreshToken: data.data.refreshToken,
        user: customerStorage.getUser()!,
      });
      original.headers.Authorization = `Bearer ${data.data.accessToken}`;
      return customerApi(original);
    } catch {
      customerStorage.clear();
      return Promise.reject(error);
    }
  },
);

export async function customerUnwrap<T>(
  promise: Promise<{ data: ApiEnvelope<T> }>,
): Promise<T> {
  const response = await promise;
  return response.data.data;
}

import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from 'axios';

import { authStorage } from './auth-storage';
import { env } from './env';
import type { ApiEnvelope } from '@/types/api';

/**
 * Cliente HTTP autenticado para uso em Client Components.
 *
 * Anexa automaticamente o access token a cada requisição e, ao receber `401`,
 * tenta renovar a sessão uma única vez via refresh token (com rotação),
 * repetindo então a requisição original. Falha de renovação limpa a sessão.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: env.apiUrl,
  headers: { 'Content-Type': 'application/json' },
});

/** Interceptor de requisição: injeta o cabeçalho `Authorization` quando há um access token armazenado. */
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = authStorage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Marca uma requisição já reprocessada após renovação, evitando laço infinito. */
type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

/**
 * Interceptor de resposta: trata expiração de sessão com renovação automática.
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const refreshToken = authStorage.getRefreshToken();

    const shouldRefresh =
      error.response?.status === 401 &&
      original &&
      !original._retried &&
      refreshToken &&
      !original.url?.includes('/auth/');

    if (!shouldRefresh) {
      return Promise.reject(error);
    }

    original._retried = true;

    try {
      const { data } = await axios.post<
        ApiEnvelope<{ accessToken: string; refreshToken: string }>
      >(`${env.apiUrl}/auth/refresh`, { refreshToken });

      authStorage.setTokens(data.data);
      original.headers.Authorization = `Bearer ${data.data.accessToken}`;
      return apiClient(original);
    } catch (refreshError) {
      authStorage.clear();
      return Promise.reject(refreshError);
    }
  },
);

/**
 * Desembrulha o envelope `{ data }` de uma resposta do cliente autenticado.
 *
 * @typeParam T - Tipo da carga útil.
 * @param promise - Promessa de resposta do Axios.
 * @returns Carga útil já desembrulhada.
 */
export async function unwrap<T>(
  promise: Promise<{ data: ApiEnvelope<T> }>,
): Promise<T> {
  const response = await promise;
  return response.data.data;
}

/**
 * Cliente HTTP **público** (sem interceptors de autenticação).
 *
 * Para endpoints que precisam ser chamados antes do login ou sem sessão —
 * recuperação de senha, validação de cupom público, etc. Mantém o mesmo
 * `baseURL` e o desembrulho via {@link unwrap} para uniformidade.
 */
export const publicApi: AxiosInstance = axios.create({
  baseURL: env.apiUrl,
  headers: { 'Content-Type': 'application/json' },
});

publicApi.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => config,
);

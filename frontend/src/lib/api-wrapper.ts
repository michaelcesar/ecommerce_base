/**
 * api-wrapper.ts — Utilitários de wrappers padronizados de API.
 *
 * O backend envolve toda resposta de sucesso em `{ data: T, timestamp: string }`
 * (TransformInterceptor) e toda falha em `{ statusCode, message, error, path,
 * timestamp }` (AllExceptionsFilter). Este módulo fornece:
 *
 *   - `unwrap`         → extrai `data` do envelope de sucesso (re-exportado de api-client)
 *   - `ApiError`       → erro tipado com os campos do envelope de falha
 *   - `safeCall`       → executa uma chamada e devolve `{ data } | { error }`
 *   - `createApiService` → fábrica de objetos de serviço com tipagem consistente
 */

import type { AxiosInstance } from 'axios';

import type { ApiEnvelope, Paginated } from '@/types/api';

/** Formato do envelope de erro do AllExceptionsFilter. */
export interface ApiErrorPayload {
  statusCode: number;
  message: string | string[];
  error: string;
  path: string;
  timestamp: string;
}

/** Erro tipado lançado quando o servidor responde com status ≥ 400. */
export class ApiError extends Error {
  readonly statusCode: number;
  readonly messages: string[];
  readonly path: string;

  constructor(payload: ApiErrorPayload) {
    const msg = Array.isArray(payload.message)
      ? payload.message.join(', ')
      : (payload.message ?? 'Erro desconhecido');
    super(msg);
    this.name = 'ApiError';
    this.statusCode = payload.statusCode ?? 500;
    this.messages = Array.isArray(payload.message)
      ? payload.message
      : [payload.message];
    this.path = payload.path ?? '';
  }
}

/**
 * Resultado discriminado de `safeCall`.
 *
 * Use em componentes que preferem tratar o erro localmente sem try/catch.
 */
export type SafeResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

/**
 * Executa `fn` e retorna um resultado discriminado; nunca lança.
 *
 * @example
 * const result = await safeCall(() => categoriesApi.list({}));
 * if (result.ok) use(result.data);
 * else toast.error(result.error.messages[0]);
 */
export async function safeCall<T>(
  fn: () => Promise<T>,
): Promise<SafeResult<T>> {
  try {
    const data = await fn();
    return { ok: true, data };
  } catch (err: unknown) {
    if (err instanceof ApiError) return { ok: false, error: err };
    const msg =
      (err as { response?: { data?: ApiErrorPayload } }).response?.data ??
      ({
        statusCode: 500,
        message: String(err),
        error: 'Unknown',
        path: '',
        timestamp: '',
      } satisfies ApiErrorPayload);
    return { ok: false, error: new ApiError(msg as ApiErrorPayload) };
  }
}

/**
 * Desembrulha o envelope `{ data }` de uma resposta Axios.
 *
 * Centraliza a extração de `response.data.data` em um único lugar, garantindo
 * que todos os serviços consumam a API de forma consistente.
 */
export async function unwrap<T>(
  promise: Promise<{ data: ApiEnvelope<T> }>,
): Promise<T> {
  const response = await promise;
  return response.data.data;
}

/**
 * Fábrica de serviços de API.
 *
 * Cria um objeto de serviço tipado a partir de um mapa de funções que recebem
 * o cliente Axios e retornam promessas já desembrulhadas. Garante que TODAS as
 * chamadas passem pelo mesmo cliente e convenção de envelope.
 *
 * @example
 * const myApi = createApiService(apiClient, (client) => ({
 *   list: () => unwrap(client.get<ApiEnvelope<Item[]>>('/items')),
 *   create: (data: ItemInput) => unwrap(client.post<ApiEnvelope<Item>>('/items', data)),
 * }));
 */
export function createApiService<
  T extends Record<string, (...args: unknown[]) => Promise<unknown>>,
>(client: AxiosInstance, factory: (client: AxiosInstance) => T): T {
  return factory(client);
}

/** Re-exportações para uso simplificado */
export type { ApiEnvelope, Paginated };

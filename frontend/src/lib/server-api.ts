import { env } from './env';
import type { ApiEnvelope } from '@/types/api';

/**
 * Cliente de leitura para Server Components.
 *
 * Usa o `fetch` nativo (integrado ao cache do Next) para consumir endpoints
 * públicos da API e já desembrulha o envelope `{ data }`.
 *
 * @typeParam T - Tipo esperado da carga útil.
 * @param path - Caminho relativo à base da API (ex.: "/products").
 * @param options - Opções de `fetch`, incluindo revalidação do Next.
 * @returns Carga útil já desembrulhada, ou `null` quando o recurso não existe.
 */
export async function serverGet<T>(
  path: string,
  options: { revalidate?: number; tags?: string[] } = {},
): Promise<T | null> {
  let response: Response;
  try {
    response = await fetch(`${env.apiInternalUrl}${path}`, {
      next: { revalidate: options.revalidate ?? 60, tags: options.tags },
      // Sem timeout, um host inalcançável (ex.: build de produção sem a API no ar,
      // como o estágio `builder` do Dockerfile) trava até o limite do próprio SO em
      // vez de cair rápido no catch abaixo — e a geração estática do Next aborta a
      // página inteira depois de 60s. 5s é generoso para uma API saudável e curto o
      // suficiente para nunca se aproximar daquele limite.
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    return null;
  }

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Falha ao consultar a API (${response.status}): ${path}`);
  }

  const envelope = (await response.json()) as ApiEnvelope<T>;
  return envelope.data;
}

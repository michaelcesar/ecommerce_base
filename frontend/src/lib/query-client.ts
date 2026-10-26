import { QueryClient } from '@tanstack/react-query';

/**
 * Cria uma instância de `QueryClient` com padrões adequados ao projeto.
 *
 * Define um tempo de "frescor" (staleTime) que reduz refetches redundantes e
 * desabilita o refetch ao focar a janela, comportamento mais previsível para um
 * painel administrativo.
 *
 * @returns Instância configurada do `QueryClient`.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
}

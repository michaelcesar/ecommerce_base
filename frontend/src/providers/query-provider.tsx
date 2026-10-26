'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

import { ConfirmProvider } from '@/components/molecules/ConfirmDialog';
import { createQueryClient } from '@/lib/query-client';

/**
 * Provedor do TanStack Query (e do modal global de confirmação) para a árvore
 * de Client Components.
 *
 * Cria o `QueryClient` de forma preguiçosa via `useState`, garantindo uma única
 * instância estável por montagem do cliente. Envolve a subárvore com o
 * {@link ConfirmProvider} para que qualquer página possa abrir o modal global
 * de confirmação via `useConfirm()`.
 *
 * @param props.children - Subárvore que terá acesso ao cache de queries.
 */
export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);

  return (
    <QueryClientProvider client={client}>
      <ConfirmProvider>{children}</ConfirmProvider>
    </QueryClientProvider>
  );
}

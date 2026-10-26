'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { useCustomerAuth } from '@/contexts/customer-auth-context';
import { wishlistService } from '@/services/customer.service';

const KEYS = {
  all: ['wishlist'] as const,
  mine: ['wishlist', 'mine'] as const,
};

/**
 * Hook de wishlist do cliente autenticado.
 *
 * Quando não há cliente logado, a query é desabilitada e os mutadores
 * tornam-se no-ops (não dispara nada). Provê um helper `isFavorite(id)` para
 * a UI saber qual ícone exibir.
 */
export function useWishlist() {
  const { isLoggedIn } = useCustomerAuth();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: KEYS.mine,
    queryFn: wishlistService.listMine,
    enabled: isLoggedIn,
    staleTime: 60_000,
  });

  const idSet = useMemo(
    () => new Set((query.data ?? []).map((p) => p.id)),
    [query.data],
  );

  const add = useMutation({
    mutationFn: (productId: string) => wishlistService.add(productId),
    onMutate: async (productId) => {
      await qc.cancelQueries({ queryKey: KEYS.mine });
      const previous = qc.getQueryData(KEYS.mine);
      qc.setQueryData(KEYS.mine, (old: unknown) => {
        const list = (old ?? []) as { id: string }[];
        if (list.some((p) => p.id === productId)) return list;
        return [...list, { id: productId } as never];
      });
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous !== undefined) {
        qc.setQueryData(KEYS.mine, context.previous);
      }
    },
    onSettled: () => qc.invalidateQueries({ queryKey: KEYS.mine }),
  });

  const remove = useMutation({
    mutationFn: (productId: string) => wishlistService.remove(productId),
    onMutate: async (productId) => {
      await qc.cancelQueries({ queryKey: KEYS.mine });
      const previous = qc.getQueryData(KEYS.mine);
      qc.setQueryData(KEYS.mine, (old: unknown) => {
        const list = (old ?? []) as { id: string }[];
        return list.filter((p) => p.id !== productId);
      });
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous !== undefined) {
        qc.setQueryData(KEYS.mine, context.previous);
      }
    },
    onSettled: () => qc.invalidateQueries({ queryKey: KEYS.mine }),
  });

  const toggle = useCallback(
    (productId: string) => {
      if (!isLoggedIn) return;
      if (idSet.has(productId)) remove.mutate(productId);
      else add.mutate(productId);
    },
    [isLoggedIn, idSet, add, remove],
  );

  const isFavorite = useCallback(
    (productId: string) => idSet.has(productId),
    [idSet],
  );

  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
    isLoggedIn,
    isFavorite,
    toggle,
  };
}

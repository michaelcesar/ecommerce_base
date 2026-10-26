'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { accountService } from '@/services/account.service';
import { trackingAdminApi } from '@/services/tracking.service';
import { apiErrorMessage } from '@/lib/utils';
import type { CreateTrackingEventInput } from '@/types/admin';

const KEYS = {
  all: ['tracking'] as const,
  ofOrder: (orderId: string) => ['tracking', 'of', orderId] as const,
};

/** Cliente: rastreio do próprio pedido. */
export function useMyOrderTracking(orderId: string | undefined) {
  return useQuery({
    queryKey: KEYS.ofOrder(orderId ?? ''),
    queryFn: () => accountService.tracking(orderId as string),
    enabled: Boolean(orderId),
    refetchInterval: 60_000,
  });
}

/** Admin: rastreio de qualquer pedido (usa `apiClient` admin). */
export function useAdminOrderTracking(orderId: string | undefined) {
  return useQuery({
    queryKey: KEYS.ofOrder(orderId ?? ''),
    queryFn: () => trackingAdminApi.list(orderId as string),
    enabled: Boolean(orderId),
  });
}

/** Admin: adiciona evento manual. */
export function useAddTrackingEvent(orderId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTrackingEventInput) =>
      trackingAdminApi.add(orderId, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.ofOrder(orderId) });
      toast.success('Evento adicionado.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível adicionar o evento.'),
      ),
  });
}

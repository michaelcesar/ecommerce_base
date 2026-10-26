'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { webhooksApi } from '@/services/webhooks.service';
import type { AdminListParams } from '@/services/admin.service';
import type { WebhookInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-webhooks'] as const,
  list: (params?: AdminListParams) =>
    ['admin-webhooks', 'list', params] as const,
};

/**
 * Lista webhooks outbound, com suporte a paginação e busca.
 *
 * @param params - Filtros opcionais de paginação e busca.
 */
export function useAdminWebhooks(params?: AdminListParams) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => webhooksApi.list(params),
  });
}

/** Cria um webhook outbound. */
export function useCreateWebhook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: WebhookInput) => webhooksApi.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Webhook criado.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível criar o webhook.')),
  });
}

/** Atualiza um webhook existente. */
export function useUpdateWebhook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: WebhookInput }) =>
      webhooksApi.update(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Webhook atualizado.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível atualizar o webhook.'),
      ),
  });
}

/** Remove um webhook. */
export function useDeleteWebhook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => webhooksApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Webhook removido.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível remover o webhook.'),
      ),
  });
}

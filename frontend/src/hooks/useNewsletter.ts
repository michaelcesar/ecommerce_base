'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  newsletterAdminApi,
  newsletterPublicApi,
} from '@/services/newsletter.service';
import type { AdminListParams } from '@/services/admin.service';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['newsletter'] as const,
  list: (params?: AdminListParams) => ['newsletter', 'list', params] as const,
};

/** Inscreve um e-mail (vitrine). */
export function useSubscribeNewsletter() {
  return useMutation({
    mutationFn: (data: { email: string; name?: string; source?: string }) =>
      newsletterPublicApi.subscribe(data),
    onSuccess: () => toast.success('Inscrição confirmada. Bem-vindo!'),
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível inscrever agora.')),
  });
}

/**
 * Lista assinantes ativos (admin), com suporte a paginação e busca.
 *
 * @param params - Filtros opcionais de paginação e busca.
 */
export function useAdminNewsletter(params?: AdminListParams) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => newsletterAdminApi.list(params),
  });
}

/** Dispara broadcast (admin). */
export function useNewsletterBroadcast() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ subject, html }: { subject: string; html: string }) =>
      newsletterAdminApi.broadcast(subject, html),
    onSuccess: (result) => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success(`Disparado para ${result.queued} assinante(s).`);
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível disparar agora.')),
  });
}

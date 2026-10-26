'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { faqAdminApi, pagesAdminApi } from '@/services/pages.service';
import type { AdminListParams } from '@/services/admin.service';
import type { FaqInput, PageInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  pages: (params?: AdminListParams) => ['admin-pages', params] as const,
  pagesAll: ['admin-pages'] as const,
  faq: (params?: AdminListParams) => ['admin-faq', params] as const,
  faqAll: ['admin-faq'] as const,
};

/**
 * Lista páginas institucionais (admin), com suporte a paginação e busca.
 *
 * @param params - Filtros opcionais; passe `{ limit: 100 }` para carregar todas.
 */
export function useAdminPages(params?: AdminListParams) {
  return useQuery({
    queryKey: KEYS.pages(params),
    queryFn: () => pagesAdminApi.list(params),
  });
}

/** Cria uma página institucional. */
export function useCreatePage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: PageInput) => pagesAdminApi.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.pagesAll });
      toast.success('Página criada.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível criar a página.')),
  });
}

/** Atualiza uma página institucional. */
export function useUpdatePage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: PageInput }) =>
      pagesAdminApi.update(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.pagesAll });
      toast.success('Página atualizada.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível atualizar.')),
  });
}

/** Remove uma página institucional. */
export function useDeletePage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => pagesAdminApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.pagesAll });
      toast.success('Página removida.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível remover.')),
  });
}

/** Reordena as páginas institucionais. */
export function useReorderPages() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => pagesAdminApi.reorder(ids),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.pagesAll });
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível salvar a nova ordem.'),
      ),
  });
}

/**
 * Lista perguntas frequentes (admin), com suporte a paginação e busca.
 *
 * @param params - Filtros opcionais; passe `{ limit: 100 }` para carregar todas.
 */
export function useAdminFaq(params?: AdminListParams) {
  return useQuery({
    queryKey: KEYS.faq(params),
    queryFn: () => faqAdminApi.list(params),
  });
}

/** Cria uma pergunta no FAQ. */
export function useCreateFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: FaqInput) => faqAdminApi.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.faqAll });
      toast.success('Pergunta criada.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível criar.')),
  });
}

/** Atualiza uma pergunta do FAQ. */
export function useUpdateFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: FaqInput }) =>
      faqAdminApi.update(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.faqAll });
      toast.success('Pergunta atualizada.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível atualizar.')),
  });
}

/** Remove uma pergunta do FAQ. */
export function useDeleteFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => faqAdminApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.faqAll });
      toast.success('Removida.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível remover.')),
  });
}

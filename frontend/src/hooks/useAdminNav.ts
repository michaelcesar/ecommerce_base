import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { navAdminApi } from '@/services/nav.service';
import type { NavItemInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-nav'] as const,
  list: ['admin-nav', 'list'] as const,
};

/** Carrega todos os itens de menu para o CMS. */
export function useAdminNav() {
  return useQuery({ queryKey: KEYS.list, queryFn: navAdminApi.list });
}

/** Cria um novo item de menu. */
export function useCreateNavItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: NavItemInput) => navAdminApi.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Item criado.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Erro ao criar item.')),
  });
}

/** Atualiza um item de menu existente. */
export function useUpdateNavItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<NavItemInput> }) =>
      navAdminApi.update(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Item atualizado.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Erro ao atualizar item.')),
  });
}

/** Remove um item de menu (cascateia subitens). */
export function useDeleteNavItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => navAdminApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Item removido.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Erro ao remover item.')),
  });
}

/** Reordena os itens de menu. */
export function useReorderNavItems() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => navAdminApi.reorder(ids),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
    },
  });
}

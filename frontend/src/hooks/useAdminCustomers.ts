import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { customersApi, type AdminListParams } from '@/services/admin.service';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-customers'] as const,
  list: (params: AdminListParams) =>
    ['admin-customers', 'list', params] as const,
  detail: (id: string) => ['admin-customers', 'detail', id] as const,
};

/** Lista clientes paginados (com LTV/ticket médio). */
export function useAdminCustomers(params: AdminListParams) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => customersApi.list(params),
  });
}

/** Carrega o detalhe completo de um cliente. */
export function useAdminCustomer(id: string | undefined) {
  return useQuery({
    queryKey: KEYS.detail(id ?? ''),
    queryFn: () => customersApi.get(id as string),
    enabled: Boolean(id),
  });
}

/** Substitui as tags livres do cliente. */
export function useSetCustomerTags() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, tags }: { id: string; tags: string[] }) =>
      customersApi.setTags(id, tags),
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      void qc.invalidateQueries({ queryKey: KEYS.detail(vars.id) });
      toast.success('Tags atualizadas.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível atualizar as tags.'),
      ),
  });
}

/** Cria uma nota interna para o cliente. */
export function useAddCustomerNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) =>
      customersApi.addNote(id, body),
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: KEYS.detail(vars.id) });
      toast.success('Nota adicionada.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível adicionar a nota.')),
  });
}

/** Remove uma nota interna. */
export function useRemoveCustomerNote(customerId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (noteId: string) => customersApi.removeNote(noteId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.detail(customerId) });
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível remover a nota.')),
  });
}

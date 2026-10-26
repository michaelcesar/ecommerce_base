'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useCustomerAuth } from '@/contexts/customer-auth-context';
import { accountService } from '@/services/account.service';
import type { AddressInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['addresses'] as const,
  list: ['addresses', 'list'] as const,
};

/** Lista os endereços do cliente autenticado. */
export function useMyAddresses() {
  const { isLoggedIn } = useCustomerAuth();
  return useQuery({
    queryKey: KEYS.list,
    queryFn: accountService.listAddresses,
    enabled: isLoggedIn,
  });
}

/** Cria um novo endereço para o cliente autenticado. */
export function useCreateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: AddressInput) => accountService.createAddress(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Endereço salvo.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível salvar o endereço.'),
      ),
  });
}

/** Atualiza um endereço existente do cliente. */
export function useUpdateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: AddressInput }) =>
      accountService.updateAddress(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Endereço atualizado.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível atualizar.')),
  });
}

/** Remove um endereço do cliente. */
export function useDeleteAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => accountService.removeAddress(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Endereço removido.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível remover.')),
  });
}

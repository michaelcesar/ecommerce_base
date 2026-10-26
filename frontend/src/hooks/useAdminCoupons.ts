import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { couponsApi, type AdminListParams } from '@/services/admin.service';
import type { CouponInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-coupons'] as const,
  list: (params?: AdminListParams) =>
    ['admin-coupons', 'list', params] as const,
  detail: (id: string) => ['admin-coupons', 'detail', id] as const,
};

/**
 * Lista os cupons cadastrados (gestão), com suporte a paginação e busca.
 *
 * @param params - Filtros opcionais de paginação e busca.
 */
export function useAdminCoupons(params?: AdminListParams) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => couponsApi.list(params),
  });
}

/** Cria um cupom. */
export function useCreateCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CouponInput) => couponsApi.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Cupom criado.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível criar o cupom.')),
  });
}

/** Atualiza um cupom existente. */
export function useUpdateCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CouponInput> }) =>
      couponsApi.update(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Cupom atualizado.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível atualizar o cupom.'),
      ),
  });
}

/** Remove um cupom. */
export function useDeleteCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => couponsApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Cupom removido.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível remover o cupom.')),
  });
}

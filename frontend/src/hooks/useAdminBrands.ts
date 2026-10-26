import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { brandsApi, type AdminListParams } from '@/services/admin.service';
import type { BrandInput } from '@/types/admin';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-brands'] as const,
  list: (params?: AdminListParams) => ['admin-brands', 'list', params] as const,
  detail: (id: string) => ['admin-brands', 'detail', id] as const,
};

/**
 * Lista marcas (CMS + alimenta chips no formulário de produto).
 *
 * @param params - Filtros opcionais; passe `{ limit: 100 }` para selects.
 */
export function useAdminBrands(params?: AdminListParams) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => brandsApi.list(params),
  });
}

/** Cria uma marca. */
export function useCreateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: BrandInput) => brandsApi.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Marca cadastrada.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível criar a marca.')),
  });
}

/** Atualiza uma marca existente. */
export function useUpdateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: BrandInput }) =>
      brandsApi.update(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Marca atualizada.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível atualizar a marca.'),
      ),
  });
}

/** Remove uma marca. */
export function useDeleteBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => brandsApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Marca removida.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível remover.')),
  });
}

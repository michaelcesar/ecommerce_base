'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { productsImportApi } from '@/services/admin.service';
import { apiErrorMessage } from '@/lib/utils';

/** Importa produtos em lote a partir de um CSV e invalida a listagem. */
export function useImportProducts() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (csv: string) => productsImportApi.import(csv),
    onSuccess: (result) => {
      void qc.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success(
        `Import: ${result.created} novos, ${result.updated} atualizados, ${result.skipped.length} pulados.`,
      );
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Falha ao importar CSV.')),
  });
}

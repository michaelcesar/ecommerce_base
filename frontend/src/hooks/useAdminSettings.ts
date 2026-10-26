import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { settingsApi } from '@/services/admin.service';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['settings'] as const,
};

/**
 * Lista todas as configurações institucionais.
 */
export function useAdminSettings() {
  return useQuery({ queryKey: KEYS.all, queryFn: settingsApi.list });
}

/**
 * Salva (cria ou atualiza) uma configuração pela chave.
 *
 * Invalida o cache de listagem ao concluir com sucesso.
 */
export function useUpsertSetting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ key, value }: { key: string; value: unknown }) =>
      settingsApi.upsert(key, value),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Configuração salva.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Erro ao salvar configuração.')),
  });
}

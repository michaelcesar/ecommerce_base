import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { mediaApi, type AdminListParams } from '@/services/admin.service';
import { apiErrorMessage } from '@/lib/utils';

const KEYS = {
  all: ['admin-media'] as const,
  list: (params: AdminListParams) => ['admin-media', 'list', params] as const,
};

/**
 * Lista paginada da biblioteca de mídia.
 *
 * @param params - Página, limite e busca textual (opcionais).
 */
export function useMediaLibrary(params: AdminListParams = {}) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => mediaApi.list(params),
  });
}

/**
 * Envia um arquivo para a biblioteca.
 */
export function useUploadMedia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => mediaApi.upload(file),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Arquivo enviado.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Falha no upload do arquivo.')),
  });
}

/**
 * Remove um arquivo da biblioteca pela chave.
 */
export function useDeleteMedia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (key: string) => mediaApi.remove(key),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Arquivo removido.');
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, 'Não foi possível remover o arquivo.'),
      ),
  });
}

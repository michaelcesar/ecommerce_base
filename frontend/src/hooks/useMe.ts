import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { apiClient, unwrap } from '@/lib/api-client';
import { profileApi } from '@/services/admin.service';
import { apiErrorMessage } from '@/lib/utils';
import type { AuthUser } from '@/types/auth';

const KEYS = {
  all: ['me'] as const,
  profile: ['me', 'profile'] as const,
};

/**
 * Carrega o perfil do usuário admin autenticado (`GET /users/me`).
 *
 * Fonte única para o `AdminShell` (avatar/nome no header) e telas do CMS que
 * precisam saber sobre permissões/flags como `twoFactorEnabled`. Cache
 * compartilhado entre consumidores via TanStack Query.
 */
export function useMe() {
  return useQuery({
    queryKey: KEYS.profile,
    queryFn: () => unwrap<AuthUser>(apiClient.get('/users/me')),
    staleTime: 30_000,
  });
}

/**
 * Envia e define a foto de perfil do usuário do CMS, revalidando o `useMe`.
 */
export function useUploadAvatar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => profileApi.uploadAvatar(file),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
      toast.success('Foto de perfil atualizada.');
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, 'Não foi possível enviar a foto.')),
  });
}

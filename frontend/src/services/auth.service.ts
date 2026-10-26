import { apiClient, unwrap } from '@/lib/api-client';
import { authStorage } from '@/lib/auth-storage';
import type { AuthResponse } from '@/types/auth';

/**
 * Operações de autenticação para Client Components.
 *
 * Encapsula as chamadas à API e a sincronização do estado de sessão local
 * (persistência e limpeza de tokens).
 */
export const authService = {
  /**
   * Autentica por e-mail e senha e persiste os tokens emitidos.
   *
   * @param credentials - E-mail e senha.
   * @returns Resposta de autenticação (tokens + perfil).
   */
  async login(credentials: {
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const result = await unwrap<AuthResponse>(
      apiClient.post('/auth/login', credentials),
    );
    authStorage.setTokens(result);
    return result;
  },

  /**
   * Encerra a sessão no servidor (revoga tokens) e limpa o estado local.
   */
  async logout(): Promise<void> {
    await apiClient.post('/auth/logout').catch(() => undefined);
    authStorage.clear();
  },
};

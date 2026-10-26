/**
 * Tipos de autenticação espelhando as respostas da API.
 */

/** Papéis de acesso. */
export type UserRole = 'ADMIN' | 'EDITOR' | 'CUSTOMER';

/** Perfil público do usuário autenticado. */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** URL pública da foto de perfil; nulo/ausente quando não definida. */
  avatarUrl?: string | null;
  /** Sinaliza se o 2FA está ativo (admin/editor). */
  twoFactorEnabled?: boolean;
}

/** Resposta de autenticação: par de tokens e perfil. */
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

import { UserRole } from '@prisma/client';

/**
 * Conteúdo (claims) do access token JWT.
 *
 * `sub` carrega o identificador do usuário, seguindo a convenção do RFC 7519.
 */
export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}

/**
 * Conteúdo do refresh token JWT.
 *
 * Inclui `jti` (token id), que referencia o registro persistido em
 * `RefreshToken`, viabilizando rotação e revogação.
 */
export interface RefreshTokenPayload {
  sub: string;
  jti: string;
}

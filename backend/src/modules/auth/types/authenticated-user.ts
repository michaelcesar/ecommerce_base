import { UserRole } from '@prisma/client';

/**
 * Representação do usuário autenticado anexada à requisição pelo `JwtStrategy`.
 *
 * Contém apenas dados não sensíveis necessários à autorização e à identificação
 * do solicitante ao longo do ciclo da requisição.
 */
export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
}

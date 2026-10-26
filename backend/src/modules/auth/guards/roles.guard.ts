import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';

import { ROLES_KEY } from '../../../common/decorators/roles.decorator';

import type { AuthenticatedUser } from '../types/authenticated-user';

/**
 * Guard de autorização baseado em papéis (RBAC).
 *
 * Lê os papéis exigidos via `@Roles(...)`. Sem exigência declarada, libera o
 * acesso a qualquer usuário já autenticado; caso contrário, confere se o papel
 * do usuário está entre os permitidos.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  /**
   * Avalia o papel do usuário contra os papéis exigidos pela rota.
   *
   * @param context - Contexto de execução da requisição.
   * @returns `true` quando autorizado.
   * @throws ForbiddenException quando o papel é insuficiente.
   */
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const user = context.switchToHttp().getRequest().user as AuthenticatedUser;

    if (!user || !requiredRoles.includes(user.role)) {
      throw new ForbiddenException(
        'Você não tem permissão para acessar este recurso.',
      );
    }

    return true;
  }
}
